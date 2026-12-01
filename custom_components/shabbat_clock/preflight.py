"""The pre-Shabbat check (spec section 14.1).

Runs before Shabbat starts, while there is still time to fix things, and answers one
question: "will it work?". It looks at the lights, the phones, the calendar and the
settings, and returns a list of problems (each with a stable ``code`` so the message can
be shown in any language). The result is kept for the settings page; a notification is
sent only when something is wrong.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util

from .const import CONF_DRY_RUN, CONF_SUSPEND_AUTOMATIONS, DOMAIN
from .phones import resolve_notify_service

if TYPE_CHECKING:
    from .coordinator import ShabbatCoordinator

UNAVAILABLE_STATES = frozenset({"unavailable", "unknown"})

# Problem codes (messages for each live in messages/<lang>.json under "preflight").
LIGHTS_UNAVAILABLE = "lights_unavailable"
PHONE_UNREACHABLE = "phone_unreachable"
PHONE_NO_NOTIFY = "phone_no_notify"
CALENDAR_UNKNOWN = "calendar_unknown"
CYCLE_UNAVAILABLE = "cycle_unavailable"
CYCLE_NOT_READY = "cycle_not_ready"
DRY_RUN_ON = "dry_run_on"
AUTOMATION_MISSING = "automation_missing"
ROOM_MISSING = "room_missing"
ISSUES_OPEN = "issues_open"
NOTHING_CONFIGURED = "nothing_configured"


def _problem(code: str, detail: str = "", severity: str = "warning") -> dict[str, str]:
    return {"code": code, "detail": detail, "severity": severity}


def run_preflight(coordinator: ShabbatCoordinator) -> dict[str, Any]:
    """Check everything that matters, without touching any device."""
    hass = coordinator.hass
    store = coordinator.store
    engine = coordinator.engine
    problems: list[dict[str, str]] = []

    # --- zones and lights
    zones = engine.zones
    by_zone = engine.lights_by_zone()
    if not zones:
        problems.append(_problem(NOTHING_CONFIGURED, "no zones", "info"))
    for zone_id, zone in zones.items():
        if not zone.enabled:
            continue
        down = [
            light.entity_id
            for light in by_zone.get(zone_id, [])
            if (state := hass.states.get(light.entity_id)) is None
            or state.state in UNAVAILABLE_STATES
        ]
        if down:
            problems.append(_problem(LIGHTS_UNAVAILABLE, f"{zone.name}: {', '.join(down)}"))
    stale = engine.stale_rooms()
    if stale:
        problems.append(_problem(ROOM_MISSING, ", ".join(stale)))

    # --- phones
    for phone in store.data["phones"]:
        tracker = hass.states.get(phone["device_tracker"]) if phone.get("device_tracker") else None
        if tracker is None or tracker.state in UNAVAILABLE_STATES:
            problems.append(_problem(PHONE_UNREACHABLE, phone.get("name", phone["id"])))
        if phone.get("receive_notifications", True) and resolve_notify_service(hass, phone) is None:
            problems.append(_problem(PHONE_NO_NOTIFY, phone.get("name", phone["id"])))

    # --- appliance cycles: can the run start, and is the appliance ready now?
    for device in coordinator.devices.devices.values():
        key = coordinator.devices.device_key(device.id)
        skipped = (coordinator.cycle and coordinator.cycle.skips.get(key)) or store.data[
            "pending_skips"
        ].get(key)
        if not device.enabled or not device.is_cycle or not device.windows or skipped:
            continue
        ready = coordinator.devices.cycles.readiness(device)
        if ready["unavailable"]:
            problems.append(
                _problem(CYCLE_UNAVAILABLE, f"{device.name}: {', '.join(ready['unavailable'])}")
            )
        if ready["not_ready"]:
            problems.append(
                _problem(CYCLE_NOT_READY, f"{device.name}: {', '.join(ready['not_ready'])}")
            )

    # --- calendar
    if coordinator.next_entry is None or coordinator.next_exit is None:
        problems.append(_problem(CALENDAR_UNKNOWN, "", "error"))

    # --- settings
    if store.settings[CONF_DRY_RUN]:
        problems.append(_problem(DRY_RUN_ON, "", "warning"))
    registry = er.async_get(hass)
    for registry_id in store.settings[CONF_SUSPEND_AUTOMATIONS]:
        if registry.entities.get_entry(registry_id) is None:
            problems.append(_problem(AUTOMATION_MISSING, registry_id))

    # --- Repairs we raised ourselves
    open_issues = sorted(
        issue_id for (domain, issue_id) in ir.async_get(hass).issues if domain == DOMAIN
    )
    if open_issues:
        problems.append(_problem(ISSUES_OPEN, ", ".join(open_issues)))

    unassigned = [light.entity_id for light in engine.unassigned_lights()]
    report = {
        "ts": dt_util.utcnow().isoformat(),
        "ok": not any(p["severity"] in ("warning", "error") for p in problems),
        "problems": problems,
        "unassigned_lights": unassigned,
        "away_preview": engine.away_preview(),
    }
    store.data["preflight"] = report
    store.log("preflight", ok=report["ok"], problems=[p["code"] for p in problems])
    return report
