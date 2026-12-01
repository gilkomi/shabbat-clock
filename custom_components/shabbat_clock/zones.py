"""Shabbat zones (pure logic, spec sections 5.3 and 5.4).

A *zone* groups rooms (Home Assistant areas) under **one** dial. The assignment is held
in two maps, so "one zone per room" and "one zone per light" are structural facts rather
than rules to be checked after the fact:

* ``room_zone``: ``area_id -> zone_id``
* ``light_override``: ``light registry id -> zone_id | None`` (``None`` means "no zone")

A light belongs to its override if it has one, otherwise to its room's zone, otherwise
to nothing.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field
from typing import Any

from .dial import normalize_ranges, pin_at, ranges_to_pins
from .slug import make_id

ZONE_MODES = ("schedule", "always_on")
ENTRY_BEHAVIORS = ("follow_dial", "on", "off")
EXIT_ACTIONS = ("none", "on", "off")
SKIP_BEHAVIORS = ("off", "none")

MAX_NAME_LENGTH = 60


class ZoneError(ValueError):
    """Invalid zone data."""


class RoomInUseError(ZoneError):
    """The room already belongs to another zone."""

    def __init__(self, area_id: str, zone_id: str) -> None:
        super().__init__(f"Room {area_id} already belongs to zone {zone_id}")
        self.area_id = area_id
        self.zone_id = zone_id


@dataclass
class Zone:
    """One zone and its dial."""

    id: str
    name: str
    enabled: bool = True
    mode: str = "schedule"
    entry_behavior: str = "follow_dial"
    exit_action: str = "none"
    skip_behavior: str = "off"
    on_ranges: list[dict[str, str]] = field(default_factory=list)
    revision: int = 1

    @property
    def pins(self) -> list[bool]:
        return ranges_to_pins(self.on_ranges)

    def desired_at(self, minute_of_day: int) -> bool:
        """The state this zone should be in at a wall-clock minute (ignoring skips / away)."""
        if self.mode == "always_on":
            return True
        return pin_at(self.pins, minute_of_day)

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "enabled": self.enabled,
            "mode": self.mode,
            "entry_behavior": self.entry_behavior,
            "exit_action": self.exit_action,
            "skip_behavior": self.skip_behavior,
            "on_ranges": [dict(item) for item in self.on_ranges],
            "revision": self.revision,
        }

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> Zone:
        return cls(
            id=data["id"],
            name=data["name"],
            enabled=bool(data.get("enabled", True)),
            mode=data.get("mode", "schedule"),
            entry_behavior=data.get("entry_behavior", "follow_dial"),
            exit_action=data.get("exit_action", "none"),
            skip_behavior=data.get("skip_behavior", "off"),
            on_ranges=[dict(item) for item in data.get("on_ranges", [])],
            revision=int(data.get("revision", 1)),
        )


def _check_choice(value: Any, allowed: Sequence[str], label: str) -> str:
    if value not in allowed:
        raise ZoneError(f"{label} must be one of {list(allowed)}, got {value!r}")
    return str(value)


def normalize_zone_fields(data: Mapping[str, Any]) -> dict[str, Any]:
    """Validate and normalize the editable fields of a zone."""
    name = str(data.get("name", "")).strip()
    if not name:
        raise ZoneError("A zone needs a name")
    if len(name) > MAX_NAME_LENGTH:
        raise ZoneError(f"A zone name is at most {MAX_NAME_LENGTH} characters")
    try:
        ranges = normalize_ranges(data.get("on_ranges", []))
    except (KeyError, ValueError) as err:
        raise ZoneError(f"Invalid dial ranges: {err}") from err
    return {
        "name": name,
        "enabled": bool(data.get("enabled", True)),
        "mode": _check_choice(data.get("mode", "schedule"), ZONE_MODES, "mode"),
        "entry_behavior": _check_choice(
            data.get("entry_behavior", "follow_dial"), ENTRY_BEHAVIORS, "entry_behavior"
        ),
        "exit_action": _check_choice(data.get("exit_action", "none"), EXIT_ACTIONS, "exit_action"),
        "skip_behavior": _check_choice(
            data.get("skip_behavior", "off"), SKIP_BEHAVIORS, "skip_behavior"
        ),
        "on_ranges": ranges,
    }


def make_zone_id(name: str, existing: Sequence[str]) -> str:
    """A stable id derived from the name, unique among ``existing``."""
    return make_id(name, existing, "zone")


# ----------------------------------------------------------------------- assignment
def assign_room(room_zone: Mapping[str, str], area_id: str, zone_id: str | None) -> dict[str, str]:
    """Move ``area_id`` into ``zone_id`` (or out of every zone with ``None``).

    A move leaves the previous zone and enters the new one in a single step, so the room
    is never in two zones.
    """
    updated = dict(room_zone)
    if zone_id is None:
        updated.pop(area_id, None)
    else:
        updated[area_id] = zone_id
    return updated


def set_zone_rooms(
    room_zone: Mapping[str, str], zone_id: str, areas: Sequence[str], *, allow_move: bool = False
) -> dict[str, str]:
    """Make ``areas`` exactly the rooms of ``zone_id``.

    Without ``allow_move`` a room that belongs to a different zone is rejected with
    ``RoomInUseError`` (creating or editing a zone must not steal rooms silently).
    """
    updated = {area: owner for area, owner in room_zone.items() if owner != zone_id}
    for area in areas:
        owner = updated.get(area)
        if owner is not None and owner != zone_id and not allow_move:
            raise RoomInUseError(area, owner)
        updated[area] = zone_id
    return updated


def remove_zone(
    room_zone: Mapping[str, str], light_override: Mapping[str, str | None], zone_id: str
) -> tuple[dict[str, str], dict[str, str | None]]:
    """Drop a zone. Its rooms become unassigned, and lights that pointed at it follow their room."""
    rooms = {area: owner for area, owner in room_zone.items() if owner != zone_id}
    overrides = {light: owner for light, owner in light_override.items() if owner != zone_id}
    return rooms, overrides


def zone_for_light(
    light_registry_id: str,
    area_id: str | None,
    room_zone: Mapping[str, str],
    light_override: Mapping[str, str | None],
    known_zones: Sequence[str],
) -> str | None:
    """The zone that controls a light, or None.

    An override that points at a zone which no longer exists is ignored, so the light
    falls back to its room.
    """
    if light_registry_id in light_override:
        target = light_override[light_registry_id]
        if target is None:
            return None  # explicitly "no zone"
        if target in known_zones:
            return target
    if area_id is not None:
        owner = room_zone.get(area_id)
        if owner in known_zones:
            return owner
    return None
