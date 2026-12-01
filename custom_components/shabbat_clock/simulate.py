""" "What will happen this Shabbat": every planned change in time order (spec 10א.11).

A dry look at the coming cycle: nothing is operated and nothing is stored. It uses the
same rules the engines use (the dial, the windows, skips, entry and exit behaviour), so
what it shows is what would be sent, and it lets the household check a configuration
before Shabbat instead of finding out during it.
"""

from __future__ import annotations

from datetime import timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.util import dt as dt_util

from .cycle import CycleRecord, Plan
from .dial import SLOT_MINUTES

if TYPE_CHECKING:
    from .coordinator import ShabbatCoordinator


def _describe(settings: dict[str, Any]) -> str:
    return ", ".join(f"{key}={settings[key]}" for key in sorted(settings)) or "on"


def simulate(coordinator: ShabbatCoordinator) -> dict[str, Any]:
    """The planned changes for the current cycle, or an explanation why there are none."""
    cycle = coordinator.cycle
    projected = False
    if cycle is None:
        # Not latched yet (that happens a day or so before): look at the coming one as if
        # the household is home, so a configuration can be checked days ahead.
        entry, leave = coordinator.next_entry, coordinator.next_exit
        if entry is None or leave is None:
            return {"cycle_id": None, "plan": None, "events": [], "projected": False}
        cycle = CycleRecord(
            cycle_id="projected",
            candle_lighting=entry,
            havdalah=leave,
            entry_at=entry,
            exit_at=leave,
            plan=Plan.HOME,
            skips=dict(coordinator.store.data.get("pending_skips", {})),
        )
        projected = True
    zones = coordinator.engine
    devices = coordinator.devices
    events: list[dict[str, Any]] = []

    def add(moment, kind: str, item_id: str, name: str, what: str, reason: str) -> None:
        events.append(
            {
                "at": moment.isoformat(),
                "kind": kind,
                "id": item_id,
                "name": name,
                "what": what,
                "reason": reason,
            }
        )

    if cycle.plan is Plan.AWAY:
        for light in zones.away_targets():
            add(cycle.entry_at, "light", light.entity_id, light.name, "off", "away")
        for device in devices.devices.values():
            if device.enabled:
                desired = device.away_desired(devices._off(device))
                if desired.kind == "set":
                    add(
                        cycle.entry_at,
                        "device",
                        device.id,
                        device.name,
                        _describe(desired.settings),
                        "away",
                    )
        return {
            "cycle_id": cycle.cycle_id,
            "plan": cycle.plan.value,
            "events": events,
            "projected": projected,
        }

    skips = cycle.skips
    start_minute = zones.local_minute(cycle.entry_at)

    for zone in zones.zones.values():
        if not zone.enabled:
            continue
        key = zones.zone_key(zone.id)
        if key in skips:
            if skips[key] == "off":
                add(cycle.entry_at, "zone", zone.id, zone.name, "off", "skipped")
            continue
        state = zones._entry_state(zone, start_minute)
        add(cycle.entry_at, "zone", zone.id, zone.name, "on" if state else "off", "entry")
        if zone.mode == "always_on":
            continue
        moment = cycle.entry_at
        while moment < cycle.exit_at:
            moment = _next_slot(moment)
            if moment >= cycle.exit_at:
                break
            wanted = zone.desired_at(zones.local_minute(moment))
            if wanted != state:
                state = wanted
                add(moment, "zone", zone.id, zone.name, "on" if state else "off", "schedule")
        if zone.exit_action != "none":
            add(cycle.exit_at, "zone", zone.id, zone.name, zone.exit_action, "exit")

    for device in devices.devices.values():
        if not device.enabled:
            continue
        off = devices._off(device)
        skip = skips.get(devices.device_key(device.id))
        if device.is_cycle:
            if skip is None:
                _simulate_cycle(add, device, zones, cycle, start_minute)
            continue
        if skip is not None:
            desired = device.skip_desired(off, skip)
            if desired.kind == "set":
                add(
                    cycle.entry_at,
                    "device",
                    device.id,
                    device.name,
                    _describe(desired.settings),
                    "skipped",
                )
            continue
        current = devices._vet(device, device.entry_desired(start_minute, off), "entry")
        if current.kind == "set":
            add(
                cycle.entry_at,
                "device",
                device.id,
                device.name,
                _describe(current.settings),
                "entry",
            )
        if device.mode == "schedule":
            moment = cycle.entry_at
            while moment < cycle.exit_at:
                moment = _next_slot(moment)
                if moment >= cycle.exit_at:
                    break
                wanted = device.desired_at(zones.local_minute(moment), off)
                if wanted.kind != "set" or wanted.signature == current.signature:
                    continue
                vetted = devices._vet(device, wanted, "schedule")
                current = wanted
                if vetted.kind == "set":
                    add(
                        moment,
                        "device",
                        device.id,
                        device.name,
                        _describe(vetted.settings),
                        "schedule",
                    )
        exit_desired = device.exit_desired(off)
        if exit_desired.kind == "set":
            add(
                cycle.exit_at,
                "device",
                device.id,
                device.name,
                _describe(exit_desired.settings),
                "exit",
            )
        for action in device.lead_actions:
            add(
                cycle.entry_at - timedelta(minutes=action["lead_minutes"]),
                "action",
                action["id"],
                device.name,
                f"{action['action']} (before Shabbat)",
                "lead",
            )

    events.sort(key=lambda event: (event["at"], event["kind"], event["name"]))
    return {
        "cycle_id": cycle.cycle_id,
        "plan": cycle.plan.value,
        "events": events,
        "projected": projected,
    }


def _simulate_cycle(add, device, zones, cycle, start_minute: int) -> None:
    """An appliance cycle starts a run (if it is ready) when each of its windows opens."""

    def label(window) -> str:
        program = window["settings"].get("program")
        return f"start run ({program})" if program else "start run"

    window = device.window_at(start_minute)
    if window is not None:  # already open at entry: it is tried straight away
        add(cycle.entry_at, "device", device.id, device.name, label(window), "cycle")
    previous = window["id"] if window else None
    moment = cycle.entry_at
    while moment < cycle.exit_at:
        moment = _next_slot(moment)
        if moment >= cycle.exit_at:
            break
        window = device.window_at(zones.local_minute(moment))
        now_id = window["id"] if window else None
        if window is not None and now_id != previous:
            add(moment, "device", device.id, device.name, label(window), "cycle")
        previous = now_id


def _next_slot(moment):
    """The next quarter-hour mark of the local clock after ``moment``."""
    local = dt_util.as_local(moment).replace(second=0, microsecond=0)
    minutes = SLOT_MINUTES - local.minute % SLOT_MINUTES
    return dt_util.as_utc(local + timedelta(minutes=minutes))
