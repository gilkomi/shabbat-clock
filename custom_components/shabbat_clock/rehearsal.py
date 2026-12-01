"""A rehearsal ("test cycle"): the whole Shabbat machinery on a weekday, safely.

A rehearsal is a normal cycle that is marked ``test``. It differs from the real thing in
what it is allowed to touch:

* only the entities named as **live** are really operated; every other command is only
  logged, exactly as in dry-run;
* live entities are **paced**: a minimum gap between two commands to the same entity and
  a ceiling on the number of commands, so a test can never wear out a relay or a motor;
* **faults** can be injected (an entity ignores its first N commands) to watch the
  follow-up logic work;
* the state of every live entity is **snapshotted** first and put back at the end;
* nothing leaves the house: no questions or checklists to phones, no suspended
  automations, no entered/exited events, no device lead or exit actions (scripts).

Nothing here imports the coordinator; the coordinator owns the life cycle.
"""

from __future__ import annotations

import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from typing import Any

from homeassistant.core import HomeAssistant

RESTRICTED_DOMAINS_NEVER_LIVE = frozenset({"dolphin"})
GAP_SECONDS_BY_DOMAIN = {"cover": 90.0, "climate": 120.0}
DEFAULT_GAP_SECONDS = 30.0
DEFAULT_MAX_COMMANDS = 10
MIN_ENTRY_MINUTES = 1
MAX_DURATION_MINUTES = 120
LEAD_TIME_HOURS = 12  # a test must be over this long before the real Shabbat starts


def gap_for(entity_id: str) -> float:
    """Minimum seconds between two commands to ``entity_id`` during a rehearsal."""
    return GAP_SECONDS_BY_DOMAIN.get(entity_id.split(".", 1)[0], DEFAULT_GAP_SECONDS)


@dataclass
class Rehearsal:
    """The limits a rehearsal puts on the actuator."""

    live: set[str] = field(default_factory=set)
    faults: dict[str, int] = field(default_factory=dict)
    max_commands: int = DEFAULT_MAX_COMMANDS
    counts: dict[str, int] = field(default_factory=dict)
    last_command: dict[str, float] = field(default_factory=dict)

    def is_live(self, entity_id: str) -> bool:
        return entity_id in self.live

    def seconds_to_wait(self, entity_id: str) -> float:
        last = self.last_command.get(entity_id)
        if last is None:
            return 0.0
        return max(0.0, gap_for(entity_id) - (time.monotonic() - last))

    @classmethod
    def from_record(cls, record: dict[str, Any]) -> Rehearsal:
        return cls(
            live=set(record.get("live", [])),
            faults={k: int(v) for k, v in dict(record.get("faults", {})).items()},
            max_commands=int(record.get("max_commands", DEFAULT_MAX_COMMANDS)),
        )


def snapshot(hass: HomeAssistant, entities: list[str]) -> dict[str, dict[str, Any]]:
    """What each live entity looks like now, so it can be put back."""
    shot: dict[str, dict[str, Any]] = {}
    for entity_id in entities:
        state = hass.states.get(entity_id)
        if state is None:
            continue
        shot[entity_id] = {
            "state": state.state,
            "position": state.attributes.get("current_position"),
            "temperature": state.attributes.get("temperature"),
        }
    return shot


async def restore(
    hass: HomeAssistant,
    shot: dict[str, dict[str, Any]],
    *,
    wait: Callable[[float], Awaitable[Any]],
    seconds_to_wait: Callable[[str], float],
) -> dict[str, bool]:
    """Put every snapshotted entity back; returns ``{entity_id: ok}``.

    Waits out the pacing gap first, so the restore never follows a test command too
    closely. Entities that were unavailable are left alone.
    """
    results: dict[str, bool] = {}
    for entity_id, before in shot.items():
        pause = seconds_to_wait(entity_id)
        if pause > 0:
            await wait(pause)
        domain = entity_id.split(".", 1)[0]
        state = before["state"]
        if state in ("unavailable", "unknown"):
            results[entity_id] = True
            continue
        try:
            if domain == "cover":
                if before.get("position") is not None:
                    await hass.services.async_call(
                        "cover",
                        "set_cover_position",
                        {"entity_id": entity_id, "position": before["position"]},
                        blocking=True,
                    )
                else:
                    service = "open_cover" if state == "open" else "close_cover"
                    await hass.services.async_call(
                        "cover", service, {"entity_id": entity_id}, blocking=True
                    )
            elif domain == "climate":
                await hass.services.async_call(
                    "climate",
                    "set_hvac_mode",
                    {"entity_id": entity_id, "hvac_mode": state},
                    blocking=True,
                )
                if before.get("temperature") is not None and state != "off":
                    await hass.services.async_call(
                        "climate",
                        "set_temperature",
                        {"entity_id": entity_id, "temperature": before["temperature"]},
                        blocking=True,
                    )
            else:
                service = "turn_on" if state == "on" else "turn_off"
                await hass.services.async_call(
                    "homeassistant", service, {"entity_id": [entity_id]}, blocking=True
                )
            results[entity_id] = True
        except Exception:
            results[entity_id] = False
    return results
