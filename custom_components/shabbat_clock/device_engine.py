"""The device engine: runs every non-light device through Shabbat (spec section 10א).

It follows the same rules as the zone engine (``circuit_engine.py``):

* the wanted state is a function of the time of day, never a remembered command;
* the device is only touched at moments where that wanted state changes, plus entry,
  exit and "not home";
* at entry a command is always sent;
* what was last commanded is kept in the cycle record, so a restart does not repeat it;
* nothing raises into the caller, and dry-run only logs.
"""

from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .actuator import ActuationResult, Actuator
from .adapters import BLOCKED_DOMAINS, Adapter, SettingsError, adapter_for
from .appliance_cycle import START_SERVICES, STEP_SERVICES, ApplianceCycles
from .const import DOMAIN
from .cycle import CycleRecord
from .device_actions import KEYWORDS, DeviceActions
from .devices import (
    LEAVE,
    SAFETY_RANK,
    Desired,
    Device,
    DeviceError,
    make_device_id,
    normalize_device_fields,
)
from .dial import changed_between_minutes, minutes_to_next_change
from .retry import MAX_RETRIES, Retry, retry_key
from .retry import PREFIX as RETRY_PREFIX
from .store import RevisionConflictError

if TYPE_CHECKING:
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)

NATIVE_KEYWORDS = KEYWORDS
NATIVE_ACTIONS = {
    "switch": "turn_on",
    "input_boolean": "turn_on",
    "button": "press",
    "script": "turn_on",
}
TICK_KEY = "device_tick"
SAFETY_ATTEMPTS = 5
# Reasons that never wait for a device to go idle (nobody is home, Shabbat is over, skipped...).
IDLE_BYPASS = frozenset({"away", "exit", "skipped", "idle", "cap"})
DEFAULT_IDLE_STABLE_MINUTES = 5.0
RESTRICTED_CLASSES = frozenset({"heating", "water", "access"})
SETTINGS_FIELDS = (
    "settings",
    "outside_settings",
    "entry_settings",
    "exit_settings",
    "away_settings",
)


class DeviceEngine:
    """Owns the devices and drives them."""

    def __init__(self, hass: HomeAssistant, store: ShabbatStore, actuator: Actuator) -> None:
        self.hass = hass
        self.store = store
        self.actuator = actuator
        self._on_changed: Callable[[], None] | None = None
        self._run_lock = asyncio.Lock()
        self.actions = DeviceActions(self)
        self.cycles = ApplianceCycles(hass, store, actuator)

    def set_change_callback(self, callback: Callable[[], None]) -> None:
        self._on_changed = callback

    def _changed(self) -> None:
        self.store.schedule_save()
        if self._on_changed is not None:
            self._on_changed()

    # ------------------------------------------------------------------ read model
    @property
    def devices(self) -> dict[str, Device]:
        return {did: Device.from_dict(data) for did, data in self.store.data["devices"].items()}

    def get_device(self, device_id: str) -> Device | None:
        data = self.store.data["devices"].get(device_id)
        return Device.from_dict(data) if data else None

    @staticmethod
    def device_key(device_id: str) -> str:
        return f"device:{device_id}"

    def entity_id_of(self, device: Device) -> str | None:
        entry = er.async_get(self.hass).entities.get_entry(device.entity)
        return entry.entity_id if entry else None

    def adapter_of(self, device: Device) -> Adapter | None:
        entity_id = self.entity_id_of(device)
        return adapter_for(entity_id) if entity_id else None

    # ------------------------------------------------------------------ CRUD
    def _validate(self, fields: dict[str, Any], *, creating: bool) -> dict[str, Any]:
        normalized = normalize_device_fields(fields)
        entry = er.async_get(self.hass).entities.get_entry(normalized["entity"])
        if entry is None:
            raise DeviceError("Unknown entity (a registry id is required)")
        if normalized["cycle"] is not None:
            self._validate_cycle(normalized, entry)
            self.actions.validate(normalized)
            return normalized
        adapter = adapter_for(entry.entity_id)
        if adapter is None:
            raise DeviceError(f"{entry.entity_id} cannot be controlled by Shabbat Clock")
        state = self.hass.states.get(entry.entity_id)
        try:
            for name in SETTINGS_FIELDS:
                adapter.validate(normalized[name], state)
            for window in normalized["windows"]:
                adapter.validate(window["settings"], state)
        except SettingsError as err:
            raise DeviceError(str(err)) from err
        self._validate_idle_guard(normalized, adapter)
        self.actions.validate(normalized)
        safety = normalized["safety"]
        if safety.get("allow_auto_on") and not (
            safety.get("acks") and safety.get("max_continuous_on_minutes", 0) > 0
        ):
            raise DeviceError("Automatic switch-on needs an acknowledgement and a time limit")
        floor = adapter.default_safety
        given = (fields.get("safety") or {}).get("class")
        if given is None and creating:
            normalized["safety"]["class"] = floor
        elif SAFETY_RANK[normalized["safety"]["class"]] < SAFETY_RANK[floor]:
            raise DeviceError(f"Safety class cannot be lower than {floor} for this kind of device")
        return normalized

    def _validate_cycle(self, normalized: dict[str, Any], entry: er.RegistryEntry) -> None:
        """An appliance cycle may only use entities and services that are known to be safe."""
        registry = er.async_get(self.hass).entities
        if entry.domain not in START_SERVICES:
            raise DeviceError(f"{entry.entity_id} cannot start a cycle (use a button or a switch)")
        cycle = normalized["cycle"]

        def known(registry_id: str, what: str) -> er.RegistryEntry:
            found = registry.get_entry(registry_id)
            if found is None:
                raise DeviceError(f"Unknown entity in {what} (a registry id is required)")
            return found

        for step in [*cycle["prepare_steps"], *cycle["after_finish_steps"]]:
            target = known(step["entity"], "a step")
            if target.domain in BLOCKED_DOMAINS or step["action"] not in STEP_SERVICES.get(
                target.domain, frozenset()
            ):
                raise DeviceError(f"{target.domain}.{step['action']} is not an allowed step")
            if step.get("verify"):
                known(step["verify"]["entity"], "a step check")
        for condition in [
            *cycle["ready_when"],
            *[c for c in (cycle["started_when"], cycle["finished_when"]) if c],
        ]:
            known(condition["entity"], "a condition")
        safety = normalized["safety"]
        if not safety.get("acks"):
            raise DeviceError("An appliance cycle needs an acknowledgement (it runs unattended)")
        self._validate_programs(normalized, registry)

    def _validate_programs(self, normalized: dict[str, Any], registry: Any) -> None:
        """A window's program must be one the selecting entity offers (when it says so)."""
        steps = [s for s in normalized["cycle"]["prepare_steps"] if "{{program}}" in str(s["data"])]
        programs = [w["settings"].get("program") for w in normalized["windows"]]
        if steps and any(p is None for p in programs):
            raise DeviceError("Every window needs a program: a prepare step uses {{program}}")
        for step in steps:
            target = registry.get_entry(step["entity"])
            state = self.hass.states.get(target.entity_id) if target else None
            options = state.attributes.get("options") if state else None
            for program in programs:
                if options and program not in options:
                    raise DeviceError(f"Program {program!r} is not one of {list(options)}")

    def _validate_idle_guard(self, normalized: dict[str, Any], adapter: Adapter) -> None:
        guard = normalized["guard"]
        if not guard.get("idle_entity"):
            return
        if adapter.name != "onoff":
            raise DeviceError("Waiting for a device to go idle only works for switches")
        entry = er.async_get(self.hass).entities.get_entry(guard["idle_entity"])
        if entry is None or entry.domain != "sensor":
            raise DeviceError("The idle sensor must be a sensor entity (a registry id)")
        if not guard.get("idle_below", 0) > 0:
            raise DeviceError("guard.idle_below must be greater than zero")

    def create_device(self, fields: dict[str, Any]) -> Device:
        normalized = self._validate(fields, creating=True)
        device_id = make_device_id(normalized["name"], list(self.store.data["devices"]))
        device = Device(id=device_id, revision=1, **normalized)
        self.store.data["devices"][device_id] = device.to_dict()
        self.store.log("device_created", device=device_id)
        self._changed()
        return device

    def update_device(
        self, device_id: str, fields: dict[str, Any], *, expected_revision: int | None = None
    ) -> Device:
        current = self.get_device(device_id)
        if current is None:
            raise DeviceError(f"Unknown device {device_id}")
        if expected_revision is not None and expected_revision != current.revision:
            raise RevisionConflictError(
                f"Device {device_id} changed (revision {current.revision}, "
                f"expected {expected_revision})"
            )
        merged = {**current.to_dict(), **fields}
        if fields.get("entity") and fields["entity"] != current.entity:
            # an acknowledgement belongs to one entity: a new one has to be given again
            merged["safety"] = {**merged["safety"], "acks": [], "allow_auto_on": False}
        normalized = self._validate(merged, creating=False)
        updated = Device(id=device_id, revision=current.revision + 1, **normalized)
        self.store.data["devices"][device_id] = updated.to_dict()
        self.store.log("device_updated", device=device_id)
        self._changed()
        return updated

    def delete_device(self, device_id: str) -> None:
        if device_id not in self.store.data["devices"]:
            raise DeviceError(f"Unknown device {device_id}")
        del self.store.data["devices"][device_id]
        self.store.log("device_deleted", device=device_id)
        self._changed()

    # ------------------------------------------------------------------ safety
    @staticmethod
    def is_off(settings: dict[str, Any]) -> bool:
        return (
            settings.get("on") is False
            or settings.get("hvac_mode") == "off"
            or settings.get("state") == "closed"
        )

    def _vet(self, device: Device, desired: Desired, reason: str) -> Desired:
        """Safety classes may turn a "switch on" into "leave alone" (spec 10א.5)."""
        if desired.kind != "set" or device.safety_class not in RESTRICTED_CLASSES:
            return desired
        if self.is_off(desired.settings) or not desired.settings:
            return desired
        allowed = bool(device.safety.get("allow_auto_on")) and bool(device.safety.get("acks"))
        if reason in ("away", "skipped"):
            allowed = False
        if allowed:
            return desired
        self.store.log("safety_blocked", device=device.id, cls=device.safety_class, reason=reason)
        return LEAVE

    # ------------------------------------------------------------------ operating
    def skip_of(self, cycle: CycleRecord, device_id: str) -> str | None:
        return cycle.skips.get(self.device_key(device_id))

    @staticmethod
    def local_minute(now: datetime) -> int:
        from .circuit_engine import CircuitEngine

        return CircuitEngine.local_minute(now)

    async def _send(
        self,
        cycle: CycleRecord,
        device: Device,
        desired: Desired,
        reason: str,
        *,
        force: bool = False,
        retry_tries: int | None = None,
    ) -> ActuationResult | None:
        desired = self._vet(device, desired, reason)
        key = self.device_key(device.id)
        if desired.kind == "leave":
            cycle.sent.pop(retry_key(key), None)
            self._clear_idle(cycle, device)
            return None
        if not force and cycle.sent.get(key) == desired.signature:
            return None
        entity_id = self.entity_id_of(device)
        adapter = self.adapter_of(device)
        if entity_id is None or adapter is None:
            self.store.log("device_entity_missing", device=device.id)
            cycle.failures.append(device.entity)
            return None
        if cycle.sent.get(f"native:{device.id}") and reason in (
            "entry",
            "schedule",
            "reapply",
            "retry",
        ):
            cycle.sent.pop(retry_key(key), None)
            self.store.log("device_native_mode", device=device.id, reason=reason)
            return None  # the appliance is in its own Sabbath mode: windows are paused
        state = self.hass.states.get(entity_id)
        now = dt_util.utcnow()
        if (
            self._idle_cfg(device) is None
            or reason in IDLE_BYPASS
            or not self._holds_for_idle(desired, state)
        ):
            self._clear_idle(cycle, device)
        else:
            return await self._hold_for_idle(cycle, device, desired, now)
        cap = float(device.safety.get("max_continuous_on_minutes") or 0)
        if cap and not self.is_off(desired.settings):
            cycle.sent.setdefault(f"on_since:{device.id}", now.isoformat())
        elif cap:
            cycle.sent.pop(f"on_since:{device.id}", None)
        defer_key = f"defer:{device.id}"
        wait = self._guard_wait(device, adapter, desired, state, reason, now)
        if wait is not None:
            cycle.sent[defer_key] = (now + wait).isoformat()
            self.store.log("guard_deferred", device=device.id, until=cycle.sent[defer_key])
            cycle.sent.pop(retry_key(key), None)  # the deferred command takes over
            self.store.schedule_save()
            return None
        cycle.sent.pop(defer_key, None)
        context = {
            "phase": reason,
            "window_id": desired.window_id or "",
            "cycle_id": cycle.cycle_id,
        }
        command = adapter.build(entity_id, state, desired.settings, context)
        cycle.sent[key] = desired.signature
        self.store.schedule_save()
        if command is None:
            self.store.log("device_in_place", device=device.id, reason=reason)
            cycle.sent.pop(retry_key(key), None)
            return None
        result = await self.actuator.run_command(
            key,
            entity_id,
            command,
            reason=reason,
            attempts=SAFETY_ATTEMPTS
            if device.safety_class in RESTRICTED_CLASSES and self.is_off(desired.settings)
            else None,
            verify_delay=float(device.guard.get("verify_delay_seconds", 5))
            if not self.actuator.dry_run and self.actuator.verify_delay > 0
            else None,
        )
        cycle.actions_done += len(result.ok)
        cycle.failures.extend(result.failed)
        if result.failed and not result.dry_run:
            tries = 0 if retry_tries is None else retry_tries + 1
            payload = json.dumps(
                {"kind": desired.kind, "settings": desired.settings, "window": desired.window_id}
            )
            cycle.sent[retry_key(key)] = Retry.first(now, payload, tries).encode()
        else:
            cycle.sent.pop(retry_key(key), None)
            if retry_tries is not None and result.ok:
                self.store.log(
                    "retry_recovered", key=key, entities=result.ok, tries=retry_tries + 1
                )
                while entity_id in cycle.failures:
                    cycle.failures.remove(entity_id)
        return result

    async def retry_pending(self, cycle: CycleRecord, now: datetime) -> None:
        """Try again whatever a previous command left undone on a device."""
        async with self._run_lock:
            await self._retry_locked(cycle, now)

    async def _retry_locked(self, cycle: CycleRecord, now: datetime) -> None:
        prefix = f"{RETRY_PREFIX}device:"
        for stored in [k for k in cycle.sent if k.startswith(prefix)]:
            device_id = stored[len(prefix) :]
            retry = Retry.decode(cycle.sent.get(stored))
            device = self.get_device(device_id)
            if (
                retry is None
                or device is None
                or not device.enabled
                or self.skip_of(cycle, device_id) is not None
            ):
                cycle.sent.pop(stored, None)
                continue
            if retry.due > now:
                continue
            cycle.sent.pop(stored, None)
            if retry.tries >= MAX_RETRIES:
                self.store.log("retry_gave_up", key=self.device_key(device_id), tries=retry.tries)
                continue
            entity_id = self.entity_id_of(device)
            state = self.hass.states.get(entity_id) if entity_id else None
            if state is None or state.state in ("unavailable", "unknown"):
                # cannot be operated now: look again later, without using up a try
                cycle.sent[stored] = Retry.first(now, retry.payload, retry.tries).encode()
                continue
            try:
                data = json.loads(retry.payload)
            except ValueError:
                continue
            desired = Desired(data.get("kind", "set"), data.get("settings", {}), data.get("window"))
            await self._send(cycle, device, desired, "retry", force=True, retry_tries=retry.tries)
        self.store.schedule_save()

    # ------------------------------------------------------------------ idle guard
    def _idle_cfg(self, device: Device) -> tuple[str, float, float] | None:
        """(sensor entity id, threshold, minutes it must stay below) when the guard is set."""
        guard = device.guard
        registry_id = guard.get("idle_entity")
        below = guard.get("idle_below")
        if not registry_id or not isinstance(below, (int, float)) or below <= 0:
            return None
        entry = er.async_get(self.hass).entities.get_entry(registry_id)
        if entry is None:
            return None
        stable = guard.get("idle_stable_minutes", DEFAULT_IDLE_STABLE_MINUTES)
        return entry.entity_id, float(below), float(stable)

    def _holds_for_idle(self, desired: Desired, state: Any) -> bool:
        """Only a real switch-off of a device that is still on has to wait."""
        return (
            desired.kind == "set"
            and self.is_off(desired.settings)
            and state is not None
            and state.state == "on"
        )

    @staticmethod
    def _idle_keys(device: Device) -> tuple[str, str]:
        return f"idlewait:{device.id}", f"idlebelow:{device.id}"

    def _clear_idle(self, cycle: CycleRecord, device: Device) -> None:
        for key in self._idle_keys(device):
            cycle.sent.pop(key, None)

    def is_waiting_for_idle(self, cycle: CycleRecord | None, device_id: str) -> bool:
        return cycle is not None and f"idlewait:{device_id}" in cycle.sent

    async def _hold_for_idle(
        self, cycle: CycleRecord, device: Device, desired: Desired, now: datetime
    ) -> ActuationResult | None:
        """Keep the switch-off pending until the device has stopped drawing power."""
        wait_key, _ = self._idle_keys(device)
        payload = json.dumps({"settings": desired.settings, "window": desired.window_id})
        if cycle.sent.get(wait_key) != payload:
            cycle.sent[wait_key] = payload
            self.store.log("idle_waiting", device=device.id)
        cycle.sent.pop(retry_key(self.device_key(device.id)), None)
        self.store.schedule_save()
        return await self._check_idle(cycle, device, now)

    async def _check_idle(
        self, cycle: CycleRecord, device: Device, now: datetime
    ) -> ActuationResult | None:
        """Switch a waiting device off once its power has stayed below the threshold."""
        wait_key, below_key = self._idle_keys(device)
        raw = cycle.sent.get(wait_key)
        if raw is None:
            return None
        cfg = self._idle_cfg(device)
        if cfg is None:
            self._clear_idle(cycle, device)
            return None
        sensor, threshold, stable = cfg
        reading = self.hass.states.get(sensor)
        try:
            value = float(reading.state) if reading is not None else None
        except ValueError:
            value = None
        if value is None or value >= threshold:
            # unreadable counts as "not idle": never switch off on a guess
            if cycle.sent.pop(below_key, None) is not None:
                self.store.schedule_save()
            return None
        since = self._time_of(cycle, below_key)
        if since is None:
            since = now
            cycle.sent[below_key] = now.isoformat()
            self.store.schedule_save()
        if now - since < timedelta(minutes=stable):
            return None
        try:
            data = json.loads(raw)
        except ValueError:
            self._clear_idle(cycle, device)
            return None
        self.store.log("idle_released", device=device.id, value=value)
        desired = Desired("set", data.get("settings", {}), data.get("window"))
        return await self._send(cycle, device, desired, "idle", force=True)

    def _guard_wait(
        self,
        device: Device,
        adapter: Adapter,
        desired: Desired,
        state: Any,
        reason: str,
        now: datetime,
    ) -> timedelta | None:
        """Compressor protection: how long to hold back a switch-on / switch-off, if at all."""
        if adapter.name != "climate" or state is None or reason in ("away", "exit", "skipped"):
            return None
        if state.state in ("unavailable", "unknown"):
            return None
        currently_off = state.state == "off"
        going_off = self.is_off(desired.settings)
        if going_off == currently_off:
            return None  # a change between two "on" settings is never held back
        minutes = float(
            device.guard.get("min_off_minutes" if currently_off else "min_on_minutes", 0)
        )
        remaining = timedelta(minutes=minutes) - (now - state.last_changed)
        return remaining if remaining > timedelta(0) else None

    def _off(self, device: Device) -> dict[str, Any]:
        adapter = self.adapter_of(device)
        return dict(adapter.off_settings) if adapter else {}

    async def on_entry(self, cycle: CycleRecord, now: datetime) -> None:
        """Shabbat has begun and the household is home: every device gets its entry state."""
        async with self._run_lock:
            for key in [
                k for k in cycle.sent if k.startswith(("device:", f"{RETRY_PREFIX}device:"))
            ]:
                del cycle.sent[key]
            self._mark_tick(cycle, now)
            minute = self.local_minute(now)
            for device in self.devices.values():
                if not device.enabled or device.is_cycle:
                    continue
                off = self._off(device)
                skip = self.skip_of(cycle, device.id)
                if skip is not None:
                    await self._send(
                        cycle, device, device.skip_desired(off, skip), "skipped", force=True
                    )
                    continue
                await self._send(
                    cycle, device, device.entry_desired(minute, off), "entry", force=True
                )

    @staticmethod
    def _last_tick(cycle: CycleRecord) -> datetime | None:
        text = cycle.sent.get(TICK_KEY)
        return dt_util.parse_datetime(text) if text else None

    def _mark_tick(self, cycle: CycleRecord, now: datetime) -> None:
        cycle.sent[TICK_KEY] = now.isoformat()
        self.store.schedule_save()

    async def tick(self, cycle: CycleRecord, now: datetime) -> None:
        """During Shabbat: act only where a device's wanted state has changed since last time."""
        async with self._run_lock:
            previous = self._last_tick(cycle)
            self._mark_tick(cycle, now)
            minute = self.local_minute(now)
            await self._run_due(cycle, now, minute)
            if previous is not None:
                elapsed = (now - previous).total_seconds() / 60
                start = self.local_minute(previous)
                for device in self.devices.values():
                    if not device.enabled or device.is_cycle or device.mode != "schedule":
                        continue
                    if self.skip_of(cycle, device.id) is not None:
                        continue
                    if changed_between_minutes(device.slot_ids(), start, minute, elapsed):
                        await self._send(
                            cycle,
                            device,
                            device.desired_at(minute, self._off(device)),
                            "schedule",
                        )
            for device in self.devices.values():
                if device.enabled and device.is_cycle and self.skip_of(cycle, device.id) is None:
                    await self.cycles.tick(cycle, device, minute, now)
            await self._retry_locked(cycle, now)

    async def _run_due(self, cycle: CycleRecord, now: datetime, minute: int) -> None:
        """Held-back commands whose time has come, and time limits that have run out."""
        for device in self.devices.values():
            if not device.enabled or self.skip_of(cycle, device.id) is not None:
                continue
            await self._check_idle(cycle, device, now)
            due = self._time_of(cycle, f"defer:{device.id}")
            if due is not None and due <= now:
                cycle.sent.pop(f"defer:{device.id}", None)
                await self._send(
                    cycle,
                    device,
                    device.desired_at(minute, self._off(device)),
                    "deferred",
                    force=True,
                )
            limit = self._cap_time(cycle, device)
            if limit is not None and limit <= now:
                cycle.sent.pop(f"on_since:{device.id}", None)
                self.store.log("max_on_reached", device=device.id)
                await self._send(
                    cycle, device, Desired("set", self._off(device), "cap"), "cap", force=True
                )

    @staticmethod
    def _time_of(cycle: CycleRecord, key: str) -> datetime | None:
        text = cycle.sent.get(key)
        return dt_util.parse_datetime(text) if text else None

    def _cap_time(self, cycle: CycleRecord, device: Device) -> datetime | None:
        cap = float(device.safety.get("max_continuous_on_minutes") or 0)
        since = self._time_of(cycle, f"on_since:{device.id}")
        return since + timedelta(minutes=cap) if cap and since else None

    async def on_exit(self, cycle: CycleRecord, *, queue_actions: bool = True) -> None:
        async with self._run_lock:
            if queue_actions:
                self.actions.start_exit_actions(cycle, dt_util.utcnow())
            for device in self.devices.values():
                if not device.enabled or device.is_cycle:
                    continue
                if self.skip_of(cycle, device.id) is not None:
                    continue
                await self._send(
                    cycle, device, device.exit_desired(self._off(device)), "exit", force=True
                )

    async def away_off(self, cycle: CycleRecord, reason: str) -> None:
        """Not home: each device does its ``away_action`` once (restricted ones only ever off)."""
        async with self._run_lock:
            for device in self.devices.values():
                if not device.enabled or device.is_cycle:
                    continue
                desired = device.away_desired(self._off(device))
                if device.safety_class in RESTRICTED_CLASSES and desired.kind == "leave":
                    desired = Desired("set", self._off(device), "away")
                await self._send(cycle, device, desired, "away", force=True)

    async def run_now(self, cycle: CycleRecord, device_id: str, now: datetime) -> bool:
        """Apply one device's wanted state right now (a manual test or repair)."""
        device = self.get_device(device_id)
        if device is None or device.is_cycle:
            return False
        async with self._run_lock:
            desired = device.desired_at(self.local_minute(now), self._off(device))
            await self._send(cycle, device, desired, "manual", force=True)
        return True

    def _describe(self, entry: er.RegistryEntry) -> dict[str, Any]:
        """The name a person knows an entity by, and where it lives (nothing vendor specific)."""
        device = dr.async_get(self.hass).async_get(entry.device_id) if entry.device_id else None
        device_name = (device.name_by_user or device.name) if device else None
        state = self.hass.states.get(entry.entity_id)
        friendly = state.attributes.get("friendly_name") if state else None
        own = entry.name or entry.original_name
        if friendly:
            name = str(friendly)
        elif device_name and own and own != device_name:
            name = f"{device_name} {own}"
        else:
            name = own or device_name or entry.entity_id
        area_id = entry.area_id or (device.area_id if device else None)
        area = ar.async_get(self.hass).async_get_area(area_id) if area_id else None
        return {
            "name": name,
            "device_name": device_name,
            "area": area.name if area else None,
            "integration": entry.platform,
        }

    def discover(self) -> list[dict[str, Any]]:
        """Entities that can become devices, with the adapter that would operate them.

        Disabled entities are left out. Hidden ones and ones Home Assistant files under
        configuration or diagnostics are listed but flagged, so the screen can fold them away.
        """
        registry = er.async_get(self.hass)
        used = {device.entity for device in self.devices.values()}
        found = []
        for entry in registry.entities.values():
            if entry.disabled_by is not None:
                continue
            if entry.platform == DOMAIN:
                continue  # our own switches are not devices
            adapter = adapter_for(entry.entity_id)
            is_button = entry.domain in ("button", "input_button")
            if (adapter is None and not is_button) or entry.domain == "light":
                continue
            found.append(
                {
                    "entity": entry.id,
                    "entity_id": entry.entity_id,
                    **self._describe(entry),
                    "domain": entry.domain,
                    "adapter": adapter.name if adapter else "cycle",
                    "default_safety": adapter.default_safety if adapter else "appliance",
                    "in_use": entry.id in used,
                    "hidden": entry.hidden_by is not None,
                    "category": entry.entity_category.value if entry.entity_category else None,
                }
            )
        return sorted(found, key=lambda item: (item["adapter"], item["name"].lower()))

    def power_sensors(self, registry_id: str) -> list[dict[str, Any]]:
        """Sensors that measure power or current, those on the same device first."""
        registry = er.async_get(self.hass)
        entry = registry.entities.get_entry(registry_id)
        same = entry.device_id if entry else None
        found = []
        for other in registry.entities.values():
            if other.domain != "sensor" or other.disabled_by is not None:
                continue
            state = self.hass.states.get(other.entity_id)
            kind = (state.attributes.get("device_class") if state else None) or (
                other.device_class or other.original_device_class
            )
            if kind not in ("power", "current"):
                continue
            found.append(
                {
                    "entity": other.id,
                    "entity_id": other.entity_id,
                    **self._describe(other),
                    "kind": kind,
                    "unit": state.attributes.get("unit_of_measurement") if state else None,
                    "same_device": bool(same) and other.device_id == same,
                }
            )
        return sorted(found, key=lambda i: (not i["same_device"], i["kind"] != "power", i["name"]))

    def suggest_native(self, registry_id: str) -> list[dict[str, str]]:
        """Entities on the same appliance that mention Shabbat (never switched on by themselves)."""
        registry = er.async_get(self.hass)
        entry = registry.entities.get_entry(registry_id)
        if entry is None or entry.device_id is None:
            return []
        suggestions = []
        for other in er.async_entries_for_device(registry, entry.device_id):
            if other.id == entry.id or other.disabled_by is not None:
                continue
            words = " ".join(
                str(text or "")
                for text in (
                    other.name,
                    other.original_name,
                    other.translation_key,
                    other.entity_id,
                )
            ).lower()
            if not any(word in words for word in NATIVE_KEYWORDS):
                continue
            action = NATIVE_ACTIONS.get(other.domain)
            if action:
                suggestions.append(
                    {
                        "entity": other.id,
                        "entity_id": other.entity_id,
                        "domain": other.domain,
                        "action": action,
                    }
                )
        return suggestions

    def safety_failures(self, cycle: CycleRecord) -> list[str]:
        """Names of safety-relevant devices that could not be brought to a safe state."""
        names = []
        for device in self.devices.values():
            if (
                device.safety_class in RESTRICTED_CLASSES
                and self.entity_id_of(device) in cycle.failures
            ):
                names.append(device.name)
        return names

    def adopt_current_state(self, cycle: CycleRecord, now: datetime) -> None:
        """After a restart with ``keep``: believe the devices are right, send nothing."""
        minute = self.local_minute(now)
        self._mark_tick(cycle, now)
        for device in self.devices.values():
            if device.enabled and not device.is_cycle and self.skip_of(cycle, device.id) is None:
                desired = device.desired_at(minute, self._off(device))
                if desired.kind == "set":
                    cycle.sent[self.device_key(device.id)] = desired.signature

    async def reapply(self, cycle: CycleRecord, now: datetime) -> None:
        async with self._run_lock:
            self._mark_tick(cycle, now)
            minute = self.local_minute(now)
            for device in self.devices.values():
                if (
                    device.enabled
                    and not device.is_cycle
                    and self.skip_of(cycle, device.id) is None
                ):
                    await self._send(
                        cycle,
                        device,
                        device.desired_at(minute, self._off(device)),
                        "reapply",
                        force=True,
                    )

    def next_boundary(self, cycle: CycleRecord, now: datetime) -> datetime | None:
        minute = self.local_minute(now)
        soonest: int | None = None
        moments: list[datetime] = []
        for device in self.devices.values():
            if not device.enabled or self.skip_of(cycle, device.id) is not None:
                continue
            for moment in (
                self._time_of(cycle, f"defer:{device.id}"),
                self._cap_time(cycle, device),
            ):
                if moment is not None:
                    moments.append(moment)
            if device.mode != "schedule":
                continue
            if device.is_cycle:
                moments.extend(self.cycles.due_times(cycle, device))
            delta = minutes_to_next_change(device.slot_ids(), minute)
            if delta is not None and (soonest is None or delta < soonest):
                soonest = delta
        if soonest is not None:
            moments.append(now.replace(second=0, microsecond=0) + timedelta(minutes=soonest))
        future = [moment for moment in moments if moment > now]
        return min(future) if future else None
