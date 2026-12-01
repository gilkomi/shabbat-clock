"""Actions before Shabbat starts and after it ends (spec 10א.6).

Many appliances have a *native Sabbath mode* that must be switched on **before** Shabbat
and off **after** it. How that is done differs for every maker, so the integration only
offers general building blocks: call a service on an entity, check that another entity
reached a state, retry, and (for the exit) put things back as they were.

* ``lead_actions`` run in the window ``entry_at - lead_minutes .. entry_at`` and never
  afterwards. A failure is told to the household at once, while it can still be fixed.
* ``exit_actions`` run when Shabbat ends and are retried until they work or time runs out
  (cloud devices may need a few minutes to come back). They outlive the cycle, so they are
  kept in the store as *pending* work.
"""

from __future__ import annotations

import logging
from collections.abc import Mapping
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .adapters import BLOCKED_DOMAINS
from .cycle import CycleRecord
from .devices import Device, DeviceError

if TYPE_CHECKING:
    from .device_engine import DeviceEngine

_LOGGER = logging.getLogger(__name__)

# What an action is allowed to do, by kind of entity. Anything else is refused.
ALLOWED_SERVICES: dict[str, frozenset[str]] = {
    "switch": frozenset({"turn_on", "turn_off"}),
    "input_boolean": frozenset({"turn_on", "turn_off"}),
    "button": frozenset({"press"}),
    "input_button": frozenset({"press"}),
    "select": frozenset({"select_option"}),
    "input_select": frozenset({"select_option"}),
    "number": frozenset({"set_value"}),
    "input_number": frozenset({"set_value"}),
    "scene": frozenset({"turn_on"}),
    "script": frozenset({"turn_on"}),
    "climate": frozenset({"turn_on", "turn_off", "set_hvac_mode", "set_preset_mode"}),
    "water_heater": frozenset({"turn_on", "turn_off", "set_operation_mode"}),
    "fan": frozenset({"turn_on", "turn_off", "set_preset_mode"}),
    "media_player": frozenset({"turn_off"}),
}

MAX_LEAD_TRIES = 5
KEYWORDS = ("shabbat", "shabat", "sabbath", "sabbat", "sabado", "שבת", "суббот", "samedi")


def lead_key(device_id: str, action_id: str) -> str:
    return f"lead:{device_id}:{action_id}"


class DeviceActions:
    """Runs lead and exit actions on behalf of the device engine."""

    def __init__(self, engine: DeviceEngine) -> None:
        self.engine = engine
        self.hass = engine.hass
        self.store = engine.store
        self.actuator = engine.actuator

    # ------------------------------------------------------------------ validation
    def _entity(self, registry_id: str) -> str | None:
        entry = er.async_get(self.hass).entities.get_entry(registry_id)
        return entry.entity_id if entry else None

    def validate(self, device: Mapping[str, Any]) -> None:
        for action in [*device["lead_actions"], *device["exit_actions"]]:
            entity_id = self._entity(action["target"]["entity"])
            if entity_id is None:
                raise DeviceError(f"Unknown target entity in action {action['id']}")
            domain = entity_id.split(".", 1)[0]
            if domain in BLOCKED_DOMAINS or domain not in ALLOWED_SERVICES:
                raise DeviceError(f"{entity_id} cannot be operated by an action")
            if action["action"] not in ALLOWED_SERVICES[domain]:
                raise DeviceError(f"{domain}.{action['action']} is not an allowed action")
            verify = action.get("verify")
            if verify and self._entity(verify["entity"]) is None:
                raise DeviceError(f"Unknown verify entity in action {action['id']}")

    # ------------------------------------------------------------------ one action
    async def _run(self, action: Mapping[str, Any], *, override: str | None = None) -> bool:
        """Call the service, then wait for the verify state. Never raises."""
        entity_id = self._entity(action["target"]["entity"])
        if entity_id is None:
            self.store.log("action_entity_missing", action=action["id"])
            return False
        domain = entity_id.split(".", 1)[0]
        service = override or action["action"]
        if self.actuator.dry_run:
            self.store.log("dry_run_action", key="native", reason=action["id"], targets=[entity_id])
            return True
        await self.actuator._call_service(
            domain, service, {**action.get("data", {}), "entity_id": entity_id}
        )
        verify = action.get("verify")
        if not verify:
            return True
        watched = self._entity(verify["entity"])
        step = 2.0 if self.actuator.verify_delay > 0 else 0.0
        rounds = max(1, int(verify["timeout_seconds"] / step)) if step else 3
        for _ in range(rounds):
            await self.actuator._sleep(step)
            current = self.hass.states.get(watched) if watched else None
            if current is not None and current.state == verify["state"]:
                return True
        return False

    # ------------------------------------------------------------------ before entry
    def lead_start_times(self, cycle: CycleRecord) -> list[datetime]:
        """Moments at which some lead action becomes due (for exact scheduling)."""
        times = []
        for device in self.engine.devices.values():
            if device.enabled:
                times.extend(
                    cycle.entry_at - timedelta(minutes=a["lead_minutes"])
                    for a in device.lead_actions
                )
        return times

    async def lead_tick(self, cycle: CycleRecord, now: datetime) -> list[tuple[Device, dict]]:
        """Run every due lead action once (or retry it). Returns the ones that failed loudly."""
        alerts: list[tuple[Device, dict]] = []
        if now >= cycle.entry_at:
            return alerts  # never after Shabbat has started
        for device in self.engine.devices.values():
            if not device.enabled or self.engine.skip_of(cycle, device.id) is not None:
                continue
            for action in device.lead_actions:
                if now < cycle.entry_at - timedelta(minutes=action["lead_minutes"]):
                    continue
                key = lead_key(device.id, action["id"])
                if cycle.sent.get(key) in ("done", "gave_up"):
                    continue
                tries = int(cycle.sent.get(f"{key}:tries", "0"))
                entity_id = self._entity(action["target"]["entity"])
                prior = self.hass.states.get(entity_id) if entity_id else None
                if prior is not None and f"prior:{entity_id}" not in cycle.sent:
                    cycle.sent[f"prior:{entity_id}"] = prior.state
                ok = await self._run(action)
                cycle.sent[f"{key}:tries"] = str(tries + 1)
                if ok:
                    cycle.sent[key] = "done"
                    if device.suspend_windows_during_native:
                        cycle.sent[f"native:{device.id}"] = "1"
                    self.store.log("lead_done", device=device.id, action=action["id"])
                else:
                    self.store.log(
                        "lead_failed", device=device.id, action=action["id"], tries=tries + 1
                    )
                    if (
                        f"{key}:alerted" not in cycle.sent
                        and action["on_fail"] == "notify_before_entry"
                    ):
                        cycle.sent[f"{key}:alerted"] = "1"
                        alerts.append((device, action))
                    if tries + 1 >= MAX_LEAD_TRIES:
                        cycle.sent[key] = "gave_up"
                self.store.schedule_save()
        return alerts

    # ------------------------------------------------------------------ after exit
    @property
    def pending(self) -> list[dict[str, Any]]:
        return self.store.data.setdefault("pending_exit_actions", [])

    def start_exit_actions(self, cycle: CycleRecord, now: datetime) -> None:
        """Queue each enabled device's exit actions; they are retried until they work."""
        for device in self.engine.devices.values():
            if not device.enabled or self.engine.skip_of(cycle, device.id) is not None:
                continue
            for action in device.exit_actions:
                entity_id = self._entity(action["target"]["entity"])
                self.pending.append(
                    {
                        "device": device.id,
                        "device_name": device.name,
                        "action": action,
                        "prior": cycle.sent.get(f"prior:{entity_id}") if entity_id else None,
                        "deadline": (
                            now + timedelta(minutes=action["retry_until_minutes"])
                        ).isoformat(),
                        "tries": 0,
                    }
                )
        self.store.schedule_save()

    async def run_pending(self, now: datetime) -> list[dict[str, Any]]:
        """Try each queued exit action; returns the ones that ran out of time."""
        expired: list[dict[str, Any]] = []
        for item in list(self.pending):
            action = item["action"]
            override = None
            if action.get("restore") and item.get("prior") in ("on", "off"):
                override = "turn_on" if item["prior"] == "on" else "turn_off"
            ok = await self._run(action, override=override)
            item["tries"] += 1
            if item not in self.pending:
                continue  # finished by another pass meanwhile
            if ok:
                self.pending.remove(item)
                self.store.log("exit_action_done", device=item["device"], action=action["id"])
            elif now >= (dt_util.parse_datetime(item["deadline"]) or now):
                self.pending.remove(item)
                expired.append(item)
                self.store.log("exit_action_failed", device=item["device"], action=action["id"])
        self.store.schedule_save()
        return expired
