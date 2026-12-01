"""Zones: configuration, light resolution and (below) the Shabbat-time engine.

Home Assistant knows the rooms (areas) and which light lives in which room; this module
only adds the *zone* layer on top (spec section 5). Nothing is cached: the room of a
light is read from the registries every time, so moving a light to another room in Home
Assistant, or adding a new bulb to a room, is picked up automatically.
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .actuator import ActuationResult, Actuator
from .const import CONF_AWAY_LIGHTS_EXCLUDE, CONF_AWAY_OFF_ALL_LIGHTS, ZONE_MODE_ALWAYS_ON
from .cycle import CycleRecord
from .dial import changed_between_minutes, minutes_to_next_change
from .retry import MAX_RETRIES, Retry, retry_key
from .retry import PREFIX as RETRY_PREFIX
from .store import RevisionConflictError
from .zones import (
    Zone,
    ZoneError,
    assign_room,
    make_zone_id,
    normalize_zone_fields,
    remove_zone,
    set_zone_rooms,
    zone_for_light,
)

if TYPE_CHECKING:
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)

UNASSIGNED = object()


@dataclass(frozen=True)
class LightInfo:
    """A light and where Home Assistant says it lives."""

    entity_id: str
    registry_id: str
    area_id: str | None
    name: str


class CircuitEngine:
    """Owns the zones and drives their lights."""

    def __init__(self, hass: HomeAssistant, store: ShabbatStore, actuator: Actuator) -> None:
        self.hass = hass
        self.store = store
        self.actuator = actuator
        self._on_zones_changed: Callable[[], None] | None = None
        self._run_lock = asyncio.Lock()

    def set_change_callback(self, callback: Callable[[], None]) -> None:
        """Called after any zone / assignment change (entities listen to this)."""
        self._on_zones_changed = callback

    def _changed(self) -> None:
        self.store.schedule_save()
        if self._on_zones_changed is not None:
            self._on_zones_changed()

    # ------------------------------------------------------------------ read model
    @property
    def zones(self) -> dict[str, Zone]:
        return {zid: Zone.from_dict(data) for zid, data in self.store.data["zones"].items()}

    def get_zone(self, zone_id: str) -> Zone | None:
        data = self.store.data["zones"].get(zone_id)
        return Zone.from_dict(data) if data else None

    @property
    def room_zone(self) -> dict[str, str]:
        return self.store.data["room_zone"]

    @property
    def light_override(self) -> dict[str, str | None]:
        return self.store.data["light_override"]

    def rooms_of(self, zone_id: str) -> list[str]:
        return sorted(area for area, owner in self.room_zone.items() if owner == zone_id)

    # ------------------------------------------------------------------ lights
    def all_lights(self) -> list[LightInfo]:
        """Every enabled ``light`` entity with its room (entity first, then its device)."""
        ent_reg = er.async_get(self.hass)
        dev_reg = dr.async_get(self.hass)
        lights: list[LightInfo] = []
        for entry in ent_reg.entities.values():
            if entry.domain != "light" or entry.disabled_by is not None:
                continue
            area_id = entry.area_id
            if area_id is None and entry.device_id:
                device = dev_reg.async_get(entry.device_id)
                area_id = device.area_id if device else None
            lights.append(
                LightInfo(
                    entity_id=entry.entity_id,
                    registry_id=entry.id,
                    area_id=area_id,
                    name=entry.name or entry.original_name or entry.entity_id,
                )
            )
        return sorted(lights, key=lambda light: light.entity_id)

    def zone_of(self, light: LightInfo) -> str | None:
        return zone_for_light(
            light.registry_id,
            light.area_id,
            self.room_zone,
            self.light_override,
            list(self.store.data["zones"]),
        )

    def lights_by_zone(self) -> dict[str, list[LightInfo]]:
        grouped: dict[str, list[LightInfo]] = {zid: [] for zid in self.store.data["zones"]}
        for light in self.all_lights():
            zone_id = self.zone_of(light)
            if zone_id is not None:
                grouped[zone_id].append(light)
        return grouped

    def unassigned_lights(self) -> list[LightInfo]:
        return [light for light in self.all_lights() if self.zone_of(light) is None]

    def stale_rooms(self) -> list[str]:
        """Rooms in a zone that no longer exist in Home Assistant."""
        known = set(ar.async_get(self.hass).areas)
        return sorted(area for area in self.room_zone if area not in known)

    # ------------------------------------------------------------------ zone CRUD
    def create_zone(
        self, fields: dict[str, Any], *, rooms: list[str] | None = None, allow_move: bool = False
    ) -> Zone:
        """Create a zone. A room that already has a zone is rejected unless ``allow_move``."""
        normalized = normalize_zone_fields(fields)
        zone_id = make_zone_id(normalized["name"], list(self.store.data["zones"]))
        new_rooms = set_zone_rooms(self.room_zone, zone_id, rooms or [], allow_move=allow_move)
        zone = Zone(id=zone_id, revision=1, **normalized)
        self.store.data["zones"][zone_id] = zone.to_dict()
        self.store.data["room_zone"] = new_rooms
        self.store.log("zone_created", zone=zone_id)
        self._changed()
        return zone

    def update_zone(
        self,
        zone_id: str,
        fields: dict[str, Any],
        *,
        expected_revision: int | None = None,
        rooms: list[str] | None = None,
        allow_move: bool = False,
    ) -> Zone:
        """Edit a zone. Stale edits are rejected (``expected_revision``)."""
        current = self.get_zone(zone_id)
        if current is None:
            raise ZoneError(f"Unknown zone {zone_id}")
        if expected_revision is not None and expected_revision != current.revision:
            raise RevisionConflictError(
                f"Zone {zone_id} changed (revision {current.revision}, "
                f"expected {expected_revision})"
            )
        merged = {**current.to_dict(), **fields}
        normalized = normalize_zone_fields(merged)
        new_rooms = (
            set_zone_rooms(self.room_zone, zone_id, rooms, allow_move=allow_move)
            if rooms is not None
            else self.room_zone
        )
        updated = Zone(id=zone_id, revision=current.revision + 1, **normalized)
        self.store.data["zones"][zone_id] = updated.to_dict()
        self.store.data["room_zone"] = new_rooms
        self.store.log("zone_updated", zone=zone_id)
        self._changed()
        return updated

    def delete_zone(self, zone_id: str) -> None:
        """Delete a zone; its rooms and overridden lights go back to being unassigned."""
        if zone_id not in self.store.data["zones"]:
            raise ZoneError(f"Unknown zone {zone_id}")
        rooms, overrides = remove_zone(self.room_zone, self.light_override, zone_id)
        del self.store.data["zones"][zone_id]
        self.store.data["room_zone"] = rooms
        self.store.data["light_override"] = overrides
        self.store.log("zone_deleted", zone=zone_id)
        self._changed()

    # ------------------------------------------------------------------ assignment
    def assign_room(self, area_id: str, zone_id: str | None) -> None:
        """Move a room into a zone (or out of every zone) in a single step."""
        if zone_id is not None and zone_id not in self.store.data["zones"]:
            raise ZoneError(f"Unknown zone {zone_id}")
        self.store.data["room_zone"] = assign_room(self.room_zone, area_id, zone_id)
        self.store.log("room_assigned", room=area_id, zone=zone_id)
        self._changed()

    def set_light_override(self, light_registry_id: str, target: Any) -> None:
        """Give one light its own zone, ``None`` (no zone), or ``UNASSIGNED`` to clear it."""
        overrides = dict(self.light_override)
        if target is UNASSIGNED:
            overrides.pop(light_registry_id, None)
        else:
            if target is not None and target not in self.store.data["zones"]:
                raise ZoneError(f"Unknown zone {target}")
            overrides[light_registry_id] = target
        self.store.data["light_override"] = overrides
        self.store.log("light_override", light=light_registry_id)
        self._changed()

    # ------------------------------------------------------------------ Shabbat time
    @staticmethod
    def local_minute(now: datetime) -> int:
        """Wall-clock minute of the day (the dial is in local time)."""
        local = dt_util.as_local(now)
        return local.hour * 60 + local.minute

    @staticmethod
    def _label(on: bool) -> str:
        return "on" if on else "off"

    @staticmethod
    def zone_key(zone_id: str) -> str:
        return f"zone:{zone_id}"

    def _skip_of(self, cycle: CycleRecord, zone_id: str) -> str | None:
        return cycle.skips.get(self.zone_key(zone_id))

    def _entry_state(self, zone: Zone, minute: int) -> bool:
        """What a zone should be at the moment Shabbat starts."""
        if zone.mode == ZONE_MODE_ALWAYS_ON:
            return True
        if zone.entry_behavior == "on":
            return True
        if zone.entry_behavior == "off":
            return False
        return zone.desired_at(minute)

    async def _send(
        self, cycle: CycleRecord, zone: Zone, desired: bool, reason: str
    ) -> ActuationResult:
        """Operate a zone's lights and remember what was commanded."""
        key = self.zone_key(zone.id)
        lights = [light.entity_id for light in self.lights_by_zone().get(zone.id, [])]
        result = await self.actuator.apply(key, lights, desired, reason=reason)
        cycle.sent[key] = "on" if desired else "off"
        cycle.actions_done += len(result.ok)
        cycle.failures.extend(result.failed)
        self._follow_up(cycle, key, result.failed)
        self.store.schedule_save()
        return result

    # ------------------------------------------------------------------ follow-up
    @staticmethod
    def _follow_up(cycle: CycleRecord, key: str, failed: list[str], tries: int = 0) -> None:
        """Remember the lights that did not take the command, so they are tried again later."""
        if failed:
            cycle.sent[retry_key(key)] = Retry.first(
                dt_util.utcnow(), ",".join(failed), tries
            ).encode()
        else:
            cycle.sent.pop(retry_key(key), None)

    async def retry_pending(self, cycle: CycleRecord, now: datetime) -> None:
        """Try again, light by light, whatever a previous command left undone."""
        async with self._run_lock:
            await self._retry_locked(cycle, now)

    async def _retry_locked(self, cycle: CycleRecord, now: datetime) -> None:
        for stored in [k for k in cycle.sent if k.startswith(RETRY_PREFIX)]:
            key = stored[len(RETRY_PREFIX) :]
            if not (key.startswith("zone:") or key == "away"):
                continue  # devices follow up on their own
            retry = Retry.decode(cycle.sent.get(stored))
            if retry is None:
                cycle.sent.pop(stored, None)
                continue
            if retry.due > now:
                continue
            on = cycle.sent.get(key) == "on" if key != "away" else False
            zone_id = key.split(":", 1)[1] if key != "away" else None
            zone = self.get_zone(zone_id) if zone_id else None
            if zone_id and (zone is None or not zone.enabled or self._skip_of(cycle, zone_id)):
                cycle.sent.pop(stored, None)  # the zone was removed, disabled or skipped
                continue
            wanted = [entity for entity in retry.payload.split(",") if entity]
            undone = [entity for entity in wanted if not self.actuator.matches(entity, on)]
            reachable = [entity for entity in undone if self._reachable(entity)]
            cycle.sent.pop(stored, None)
            if not undone:
                self._recovered(cycle, wanted, key, retry.tries, reason="already_fine")
                continue
            if retry.tries >= MAX_RETRIES:
                self.store.log("retry_gave_up", key=key, entities=undone, tries=retry.tries)
                continue
            if not reachable:
                # nothing can be operated right now (all unavailable): look again later
                cycle.sent[stored] = Retry.first(now, ",".join(undone), retry.tries).encode()
                continue
            result = await self.actuator.apply(key, reachable, on, reason="retry")
            if result.dry_run:
                continue
            cycle.actions_done += len(result.ok)
            unreachable = [entity for entity in undone if entity not in reachable]
            still = result.failed + unreachable
            self._recovered(cycle, result.ok, key, retry.tries + 1, reason="retry")
            if still:
                cycle.sent[stored] = Retry.first(now, ",".join(still), retry.tries + 1).encode()
        self.store.schedule_save()

    def _reachable(self, entity_id: str) -> bool:
        state = self.hass.states.get(entity_id)
        return state is not None and state.state not in ("unavailable", "unknown")

    def _recovered(
        self, cycle: CycleRecord, entities: list[str], key: str, tries: int, *, reason: str
    ) -> None:
        """Lights that are fine now no longer count as failures of this Shabbat."""
        for entity in entities:
            while entity in cycle.failures:
                cycle.failures.remove(entity)
        if entities and reason == "retry":
            self.store.log("retry_recovered", key=key, entities=entities, tries=tries)

    async def on_entry(self, cycle: CycleRecord, now: datetime) -> None:
        """Shabbat has begun and the household is home: put every zone in its entry state.

        A command is always sent here, even if a light already looks right, because the
        "last commanded" memory starts fresh with every cycle.
        """
        async with self._run_lock:
            for key in [k for k in cycle.sent if k.startswith(("zone:", f"{RETRY_PREFIX}zone:"))]:
                del cycle.sent[key]
            cycle.last_tick = now
            minute = self.local_minute(now)
            for zone in self.zones.values():
                if not zone.enabled:
                    continue
                skip = self._skip_of(cycle, zone.id)
                if skip is not None:
                    if skip == "off":
                        await self._send(cycle, zone, False, "skipped")
                    continue
                await self._send(cycle, zone, self._entry_state(zone, minute), "entry")

    async def tick(self, cycle: CycleRecord, now: datetime) -> None:
        """During Shabbat: act only where a zone's desired state has changed."""
        if self._run_lock.locked():
            return  # something is already being applied; the next tick will catch up
        async with self._run_lock:
            minute = self.local_minute(now)
            previous = cycle.last_tick
            cycle.last_tick = now
            if previous is None:
                await self._retry_locked(cycle, now)
                return  # first look: nothing can have changed yet
            elapsed = (now - previous).total_seconds() / 60
            start = self.local_minute(previous)
            for zone in self.zones.values():
                if not zone.enabled or self._skip_of(cycle, zone.id) is not None:
                    continue
                if zone.mode == ZONE_MODE_ALWAYS_ON:
                    continue
                if changed_between_minutes(zone.pins, start, minute, elapsed):
                    await self._send(cycle, zone, zone.desired_at(minute), "schedule")
            await self._retry_locked(cycle, now)

    async def run_now(self, cycle: CycleRecord, zone_id: str, now: datetime) -> bool:
        """Put one zone in the state its dial wants right now (a manual test or repair)."""
        zone = self.get_zone(zone_id)
        if zone is None:
            return False
        async with self._run_lock:
            await self._send(cycle, zone, zone.desired_at(self.local_minute(now)), "manual")
        return True

    async def on_exit(self, cycle: CycleRecord) -> None:
        """Shabbat is over: run each zone's exit action (``none`` by default)."""
        async with self._run_lock:
            for zone in self.zones.values():
                if not zone.enabled or self._skip_of(cycle, zone.id) is not None:
                    continue
                if zone.exit_action != "none":
                    await self._send(cycle, zone, zone.exit_action == "on", "exit")

    # ------------------------------------------------------------------ away (spec 10)
    def away_targets(self) -> list[LightInfo]:
        """Every light that "not home" switches off (zones do not matter, rooms do not matter)."""
        if not self.store.settings[CONF_AWAY_OFF_ALL_LIGHTS]:
            return []
        excluded = set(self.store.settings[CONF_AWAY_LIGHTS_EXCLUDE])
        return [light for light in self.all_lights() if light.registry_id not in excluded]

    def away_preview(self) -> dict[str, Any]:
        """What "not home" would switch off, by room, and what is protected from it."""
        areas = ar.async_get(self.hass)
        excluded = set(self.store.settings[CONF_AWAY_LIGHTS_EXCLUDE])
        enabled = bool(self.store.settings[CONF_AWAY_OFF_ALL_LIGHTS])
        rooms: dict[str, list[str]] = {}
        protected: list[str] = []
        for light in self.all_lights():
            if light.registry_id in excluded or not enabled:
                protected.append(light.entity_id)
                continue
            area = areas.async_get_area(light.area_id) if light.area_id else None
            rooms.setdefault(area.name if area else "", []).append(light.entity_id)
        return {"enabled": enabled, "rooms": rooms, "protected": protected}

    async def away_off(self, cycle: CycleRecord, reason: str) -> ActuationResult:
        """Switch every light off, once. Zones and their dials are not involved."""
        async with self._run_lock:
            targets = [light.entity_id for light in self.away_targets()]
            result = await self.actuator.apply("away", targets, False, reason=f"away_{reason}")
            cycle.actions_done += len(result.ok)
            cycle.failures.extend(result.failed)
            self._follow_up(cycle, "away", result.failed)
            self.store.schedule_save()
            return result

    def adopt_current_state(self, cycle: CycleRecord, now: datetime) -> None:
        """After a restart with ``keep``: believe the zones are right, send nothing."""
        minute = self.local_minute(now)
        for zone in self.zones.values():
            if zone.enabled and self._skip_of(cycle, zone.id) is None:
                cycle.sent[self.zone_key(zone.id)] = self._label(zone.desired_at(minute))
        cycle.last_tick = now
        self.store.schedule_save()

    async def reapply(self, cycle: CycleRecord, now: datetime) -> None:
        """After a restart with ``reapply``: send each zone's current desired state."""
        async with self._run_lock:
            minute = self.local_minute(now)
            for zone in self.zones.values():
                if zone.enabled and self._skip_of(cycle, zone.id) is None:
                    await self._send(cycle, zone, zone.desired_at(minute), "reapply")
            cycle.last_tick = now

    def next_boundary(self, cycle: CycleRecord, now: datetime) -> datetime | None:
        """The next moment a zone's dial changes state (for exact scheduling)."""
        minute = self.local_minute(now)
        soonest: int | None = None
        for zone in self.zones.values():
            if not zone.enabled or zone.mode == ZONE_MODE_ALWAYS_ON:
                continue
            if self._skip_of(cycle, zone.id) is not None:
                continue
            delta = minutes_to_next_change(zone.pins, minute)
            if delta is not None and (soonest is None or delta < soonest):
                soonest = delta
        if soonest is None:
            return None
        return now.replace(second=0, microsecond=0) + timedelta(minutes=soonest)
