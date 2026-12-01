"""Vendor profiles (spec 10א.8): optional starting points for an appliance cycle.

A profile only *suggests* a ``cycle`` section for the entities of an integration it knows;
the user reviews and saves it like any other. The core never depends on a profile, and an
appliance with no profile works through the same form. Nothing here is a requirement.
"""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

PROGRAM = "{{program}}"


def _midea_ac_lan(hass: HomeAssistant, entry: er.RegistryEntry) -> dict[str, Any] | None:
    """A Midea dishwasher through ``midea_ac_lan`` (unique ids: ``midea_ac_lan.<id>_<name>``)."""
    unique = entry.unique_id or ""
    if not unique.endswith("_start"):
        return None
    prefix = unique[: -len("_start")]
    registry = er.async_get(hass)

    def find(domain: str, name: str) -> er.RegistryEntry | None:
        wanted = f"{prefix}_{name}"
        return next(
            (
                e
                for e in registry.entities.values()
                if e.platform == "midea_ac_lan" and e.domain == domain and e.unique_id == wanted
            ),
            None,
        )

    power, program = find("switch", "power"), find("select", "program")
    door, status = find("binary_sensor", "door"), find("sensor", "status")
    if door is None or status is None:
        return None  # not a dishwasher we recognise: no suggestion rather than a wrong one
    steps: list[dict[str, Any]] = []
    if power is not None:
        steps.append(
            {
                "entity": power.entity_id,
                "action": "turn_on",
                "data": {},
                "verify": {"entity": power.entity_id, "state": "on", "timeout_seconds": 20},
            }
        )
    if program is not None:
        steps.append(
            {
                "entity": program.entity_id,
                "action": "select_option",
                "data": {"option": PROGRAM},
                "verify": {"entity": program.entity_id, "state": PROGRAM, "timeout_seconds": 20},
            }
        )
    return {
        "prepare_steps": steps,
        "ready_when": [
            {"entity": door.entity_id, "state": "off", "label": "door_closed"},
            {"entity": status.entity_id, "not_in": ["running", "pause"], "label": "idle"},
        ],
        "started_when": {"entity": status.entity_id, "in": ["running"], "timeout_minutes": 5},
        "finished_when": {
            "entity": status.entity_id,
            "in": ["power_off", "idle", "finish"],
            "stable_minutes": 5,
        },
        "retry_every_minutes": 10,
        "max_starts_per_shabbat": 2,
        "max_runtime_minutes": 240,
    }


PROFILES: dict[str, Callable[[HomeAssistant, er.RegistryEntry], dict[str, Any] | None]] = {
    "midea_ac_lan": _midea_ac_lan,
}


def suggest_cycle(hass: HomeAssistant, registry_id: str) -> dict[str, Any] | None:
    """``{"profile", "cycle", "notes"}`` for the start entity, or ``None`` when no profile fits."""
    entry = er.async_get(hass).entities.get_entry(registry_id)
    if entry is None or entry.platform not in PROFILES:
        return None
    cycle = PROFILES[entry.platform](hass, entry)
    if cycle is None:
        return None
    return {
        "profile": entry.platform,
        "cycle": cycle,
        # things the profile guessed from names, which the person has to confirm
        "notes": ["door_state", "finished_states"],
    }
