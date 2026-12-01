"""Diagnostics download (Settings, Devices & services, Shabbat Clock, Download diagnostics).

The report helps to understand what the integration thinks is going on, so it carries the
state of the cycle, the configuration and the recent log, but nothing that identifies
people or things in the house: phone names, notify services, trackers, user ids and
entity ids are replaced by short stable labels.
"""

from __future__ import annotations

import hashlib
from typing import Any

from homeassistant.core import HomeAssistant

from . import ShabbatClockConfigEntry

REDACT_KEYS = frozenset(
    {
        "name",
        "notify",
        "device_tracker",
        "device_id",
        "extra_presence_entities",
        "entity",
        "entity_id",
        "answered_by",
        "by",
        "user",
        "phone",
        "id",
        "light",
        "automation",
        "targets",
        "suspend_automations",
        "away_lights_exclude",
        "uid",
        "summary",
    }
)


def _label(value: Any) -> str:
    digest = hashlib.sha256(str(value).encode()).hexdigest()[:6]
    return f"<{digest}>"


def redact(data: Any, key: str | None = None) -> Any:
    """Copy of ``data`` with identifying values replaced by stable labels."""
    if isinstance(data, dict):
        return {k: redact(v, k) for k, v in data.items()}
    if isinstance(data, list):
        return [redact(item, key) for item in data]
    if key in REDACT_KEYS and data not in (None, "", True, False):
        return _label(data)
    return data


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ShabbatClockConfigEntry
) -> dict[str, Any]:
    coordinator = entry.runtime_data
    store = coordinator.store
    data = store.data
    report = {
        "version": entry.version,
        "phase": coordinator.phase.value,
        "plan": coordinator.plan.value,
        "household": coordinator.household.value,
        "settings": dict(store.settings),
        "counts": {
            "phones": len(data["phones"]),
            "zones": len(data["zones"]),
            "devices": len(data["devices"]),
            "rooms_in_zones": len(data["room_zone"]),
            "light_overrides": len(data["light_override"]),
            "checklist_items": len(data["checklist"]["items"]),
            "users_with_roles": len(data["users"]["roles"]),
        },
        "cycle": data.get("cycle"),
        "zones": list(data["zones"].values()),
        "devices": [
            {k: v for k, v in device.items() if k not in ("lead_actions", "exit_actions")}
            | {
                "lead_actions": len(device.get("lead_actions", [])),
                "exit_actions": len(device.get("exit_actions", [])),
            }
            for device in data["devices"].values()
        ],
        "phones": [
            {
                "language": phone.get("language"),
                "channel": phone.get("channel"),
                "receive_notifications": phone.get("receive_notifications"),
                "counts_for_presence": phone.get("counts_for_presence"),
            }
            for phone in data["phones"]
        ],
        "preflight": data.get("preflight"),
        "pending_exit_actions": len(data.get("pending_exit_actions", [])),
        "log": data["log"][-100:],
    }
    return redact(report)
