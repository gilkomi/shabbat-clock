"""Devices: configuration and time windows (pure logic, spec section 10א).

A *device* is any entity that is not a light (lights belong to zones): an air conditioner,
a shutter, a fan, a TV, a scene. Each has time **windows**, and every window carries the
*settings* the device should have during it. What the settings contain depends on the
kind of entity and is the business of ``adapters.py``; this module only knows about time
and about the behaviours around it (outside the windows, at entry, at exit, when away).

Like the zone dial, the schedule is a grid of 96 quarter-hour slots, each pointing at the
window that covers it (or at nothing). That makes "which window now" and "did anything
change between two moments" the same cheap lookups the dial already uses.
"""

from __future__ import annotations

import json
import re
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field
from typing import Any

from .appliance_cycle import CycleConfigError, check_window_settings, normalize_cycle
from .dial import (
    MINUTES_PER_DAY,
    SLOT_MINUTES,
    SLOTS_PER_DAY,
    format_hhmm,
    parse_hhmm,
)

DEVICE_MODES = ("schedule", "always", "entry_only")
OUTSIDE_BEHAVIORS = ("off", "leave", "set")
ENTRY_BEHAVIORS = ("follow_windows", "none", "set")
EXIT_ACTIONS = ("none", "off", "set")
AWAY_ACTIONS = ("off", "none", "set")
SKIP_BEHAVIORS = ("off", "none")

SAFETY_CLASSES = ("none", "motion", "heating", "water", "access", "appliance")
# A class can be raised by the user but never lowered under the kind's minimum.
SAFETY_RANK = {"none": 0, "motion": 1, "heating": 2, "water": 2, "access": 2, "appliance": 1}

DEFAULT_GUARD = {"min_off_minutes": 0, "min_on_minutes": 0, "verify_delay_seconds": 5}
MAX_NAME_LENGTH = 60


class DeviceError(ValueError):
    """Invalid device data."""


@dataclass(frozen=True)
class Desired:
    """What a device should be doing: ``set`` these settings, or ``leave`` it alone."""

    kind: str
    settings: dict[str, Any] = field(default_factory=dict)
    window_id: str | None = None

    @property
    def signature(self) -> str:
        """A stable text for "the same thing as last time" comparisons."""
        if self.kind == "leave":
            return "leave"
        items = ",".join(f"{key}={self.settings[key]!r}" for key in sorted(self.settings))
        return f"set:{items}"


LEAVE = Desired("leave")


@dataclass
class Device:
    """One device and its schedule."""

    id: str
    name: str
    entity: str
    enabled: bool = True
    mode: str = "schedule"
    settings: dict[str, Any] = field(default_factory=dict)
    windows: list[dict[str, Any]] = field(default_factory=list)
    outside_behavior: str = "off"
    outside_settings: dict[str, Any] = field(default_factory=dict)
    entry_behavior: str = "follow_windows"
    entry_settings: dict[str, Any] = field(default_factory=dict)
    exit_action: str = "none"
    exit_settings: dict[str, Any] = field(default_factory=dict)
    away_action: str = "off"
    away_settings: dict[str, Any] = field(default_factory=dict)
    skip_behavior: str = "off"
    lead_actions: list[dict[str, Any]] = field(default_factory=list)
    exit_actions: list[dict[str, Any]] = field(default_factory=list)
    suspend_windows_during_native: bool = False
    guard: dict[str, Any] = field(default_factory=lambda: dict(DEFAULT_GUARD))
    safety: dict[str, Any] = field(default_factory=lambda: {"class": "none", "acks": []})
    revision: int = 1
    # Appliance cycle (spec 10א.14): when set, the device starts runs instead of holding a state.
    cycle: dict[str, Any] | None = None

    @property
    def is_cycle(self) -> bool:
        return self.cycle is not None

    @property
    def safety_class(self) -> str:
        return str(self.safety.get("class", "none"))

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "entity": self.entity,
            "enabled": self.enabled,
            "mode": self.mode,
            "settings": dict(self.settings),
            "windows": [{**w, "settings": dict(w["settings"])} for w in self.windows],
            "outside_behavior": self.outside_behavior,
            "outside_settings": dict(self.outside_settings),
            "entry_behavior": self.entry_behavior,
            "entry_settings": dict(self.entry_settings),
            "exit_action": self.exit_action,
            "exit_settings": dict(self.exit_settings),
            "away_action": self.away_action,
            "away_settings": dict(self.away_settings),
            "skip_behavior": self.skip_behavior,
            "lead_actions": [dict(a) for a in self.lead_actions],
            "exit_actions": [dict(a) for a in self.exit_actions],
            "suspend_windows_during_native": self.suspend_windows_during_native,
            "guard": dict(self.guard),
            "safety": {**self.safety, "acks": [dict(a) for a in self.safety.get("acks", [])]},
            "revision": self.revision,
            "cycle": json.loads(json.dumps(self.cycle)) if self.cycle is not None else None,
        }

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> Device:
        defaults = cls(id=data["id"], name=data["name"], entity=data["entity"])
        values = {name: data.get(name, getattr(defaults, name)) for name in defaults.to_dict()}
        values["revision"] = int(values["revision"])
        return cls(**values)

    # ------------------------------------------------------------------ the schedule
    def slot_ids(self) -> list[str | None]:
        """For each quarter hour of the day, the id of the window covering it."""
        return windows_to_slots(self.windows)

    def window_at(self, minute_of_day: int) -> dict[str, Any] | None:
        window_id = self.slot_ids()[(minute_of_day % MINUTES_PER_DAY) // SLOT_MINUTES]
        return next((w for w in self.windows if w["id"] == window_id), None)

    def desired_at(self, minute_of_day: int, off_settings: Mapping[str, Any]) -> Desired:
        """What the device should be at a wall-clock minute (ignoring skips and away)."""
        if self.mode == "always":
            return Desired("set", dict(self.settings), "always")
        if self.mode == "entry_only":
            return LEAVE
        window = self.window_at(minute_of_day)
        if window is not None:
            return Desired("set", dict(window["settings"]), window["id"])
        return self.outside(off_settings)

    def outside(self, off_settings: Mapping[str, Any]) -> Desired:
        if self.outside_behavior == "off":
            return Desired("set", dict(off_settings), "outside")
        if self.outside_behavior == "set":
            return Desired("set", dict(self.outside_settings), "outside")
        return LEAVE

    def entry_desired(self, minute_of_day: int, off_settings: Mapping[str, Any]) -> Desired:
        """What the device should be at the moment Shabbat begins."""
        if self.mode == "always":
            return Desired("set", dict(self.settings), "always")
        if self.entry_behavior == "none":
            return LEAVE
        if self.entry_behavior == "set":
            return Desired("set", dict(self.entry_settings), "entry")
        if self.mode == "entry_only":
            return LEAVE
        return self.desired_at(minute_of_day, off_settings)

    def exit_desired(self, off_settings: Mapping[str, Any]) -> Desired:
        if self.exit_action == "off":
            return Desired("set", dict(off_settings), "exit")
        if self.exit_action == "set":
            return Desired("set", dict(self.exit_settings), "exit")
        return LEAVE

    def away_desired(self, off_settings: Mapping[str, Any]) -> Desired:
        if self.away_action == "off":
            return Desired("set", dict(off_settings), "away")
        if self.away_action == "set":
            return Desired("set", dict(self.away_settings), "away")
        return LEAVE

    def skip_desired(self, off_settings: Mapping[str, Any], behavior: str) -> Desired:
        if behavior == "off":
            return Desired("set", dict(off_settings), "skipped")
        return LEAVE


# ----------------------------------------------------------------------- windows
def windows_to_slots(windows: Sequence[Mapping[str, Any]]) -> list[str | None]:
    slots: list[str | None] = [None] * SLOTS_PER_DAY
    for window in windows:
        for index in _covered(window):
            slots[index] = window["id"]
    return slots


def _window_slots(window: Mapping[str, Any]) -> tuple[int, int]:
    start = parse_hhmm(window["from"])
    end = parse_hhmm(window["to"])
    first = start // SLOT_MINUTES
    stop = (end // SLOT_MINUTES) % SLOTS_PER_DAY
    if start % SLOT_MINUTES or end % SLOT_MINUTES:
        raise DeviceError(f"Window times must be on a {SLOT_MINUTES} minute grid: {window}")
    if first == stop:
        if start == 0 and end == MINUTES_PER_DAY:
            return 0, 0  # the whole day: handled by the caller through coverage below
        raise DeviceError(f"A window cannot be empty: {window}")
    return first, stop


def _covered(window: Mapping[str, Any]) -> list[int]:
    start = parse_hhmm(window["from"])
    end = parse_hhmm(window["to"])
    if start == 0 and end == MINUTES_PER_DAY:
        return list(range(SLOTS_PER_DAY))
    first, stop = _window_slots(window)
    covered, index = [], first
    while index != stop:
        covered.append(index)
        index = (index + 1) % SLOTS_PER_DAY
    return covered


def normalize_windows(windows: Sequence[Mapping[str, Any]]) -> list[dict[str, Any]]:
    """Validate windows: on the grid, not overlapping, each with an id and settings."""
    result: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    used: set[int] = set()
    for number, raw in enumerate(windows, start=1):
        try:
            slots = _covered(raw)
            start, end = parse_hhmm(raw["from"]), parse_hhmm(raw["to"])
        except (KeyError, ValueError) as err:
            raise DeviceError(f"Invalid window {raw!r}: {err}") from err
        if used.intersection(slots):
            raise DeviceError(f"Windows overlap: {raw!r}")
        used.update(slots)
        window_id = str(raw.get("id") or f"w{number}")
        if window_id in seen_ids:
            raise DeviceError(f"Duplicate window id {window_id}")
        seen_ids.add(window_id)
        result.append(
            {
                "id": window_id,
                "from": format_hhmm(start),
                "to": "24:00" if end == MINUTES_PER_DAY else format_hhmm(end),
                "settings": dict(raw.get("settings", {})),
            }
        )
    return result


# ----------------------------------------------------------------------- fields
def _choice(value: Any, allowed: Sequence[str], label: str) -> str:
    if value not in allowed:
        raise DeviceError(f"{label} must be one of {list(allowed)}, got {value!r}")
    return str(value)


def normalize_device_fields(data: Mapping[str, Any]) -> dict[str, Any]:
    """Validate the editable fields of a device (settings are checked by the adapter)."""
    name = str(data.get("name", "")).strip()
    if not name:
        raise DeviceError("A device needs a name")
    if len(name) > MAX_NAME_LENGTH:
        raise DeviceError(f"A device name is at most {MAX_NAME_LENGTH} characters")
    entity = str(data.get("entity", "")).strip()
    if not entity:
        raise DeviceError("A device needs an entity")
    safety = dict(data.get("safety") or {})
    guard = {**DEFAULT_GUARD, **dict(data.get("guard") or {})}
    for key in ("min_off_minutes", "min_on_minutes", "verify_delay_seconds"):
        if not isinstance(guard[key], (int, float)) or guard[key] < 0:
            raise DeviceError(f"guard.{key} must be a number of zero or more")
    if guard.get("idle_entity") is not None and not isinstance(guard["idle_entity"], str):
        raise DeviceError("guard.idle_entity must be an entity id")
    for key in ("idle_below", "idle_stable_minutes"):
        if key in guard and (
            isinstance(guard[key], bool)
            or not isinstance(guard[key], (int, float))
            or guard[key] < 0
        ):
            raise DeviceError(f"guard.{key} must be a number of zero or more")
    try:
        cycle = normalize_cycle(data.get("cycle"))
    except CycleConfigError as err:
        raise DeviceError(str(err)) from err
    if cycle is not None:
        return _cycle_device_fields(data, name, entity, cycle, safety, guard)
    return {
        "cycle": None,
        "name": name,
        "entity": entity,
        "enabled": bool(data.get("enabled", True)),
        "mode": _choice(data.get("mode", "schedule"), DEVICE_MODES, "mode"),
        "settings": dict(data.get("settings") or {}),
        "windows": normalize_windows(data.get("windows") or []),
        "outside_behavior": _choice(
            data.get("outside_behavior", "off"), OUTSIDE_BEHAVIORS, "outside_behavior"
        ),
        "outside_settings": dict(data.get("outside_settings") or {}),
        "entry_behavior": _choice(
            data.get("entry_behavior", "follow_windows"), ENTRY_BEHAVIORS, "entry_behavior"
        ),
        "entry_settings": dict(data.get("entry_settings") or {}),
        "exit_action": _choice(data.get("exit_action", "none"), EXIT_ACTIONS, "exit_action"),
        "exit_settings": dict(data.get("exit_settings") or {}),
        "away_action": _choice(data.get("away_action", "off"), AWAY_ACTIONS, "away_action"),
        "away_settings": dict(data.get("away_settings") or {}),
        "skip_behavior": _choice(data.get("skip_behavior", "off"), SKIP_BEHAVIORS, "skip_behavior"),
        "lead_actions": normalize_lead_actions(data.get("lead_actions") or []),
        "exit_actions": normalize_exit_actions(data.get("exit_actions") or []),
        "suspend_windows_during_native": bool(data.get("suspend_windows_during_native", False)),
        "guard": guard,
        "safety": {
            "class": _choice(safety.get("class", "none"), SAFETY_CLASSES, "safety.class"),
            "acks": [dict(a) for a in safety.get("acks") or []],
            **{k: v for k, v in safety.items() if k not in ("class", "acks")},
        },
    }


def _cycle_device_fields(
    data: Mapping[str, Any],
    name: str,
    entity: str,
    cycle: dict[str, Any],
    safety: dict[str, Any],
    guard: dict[str, Any],
) -> dict[str, Any]:
    """An appliance cycle device: windows are runs, and nothing else is held or reset."""
    windows = normalize_windows(data.get("windows") or [])
    if not windows:
        raise DeviceError("An appliance cycle needs at least one window")
    for window in windows:
        try:
            check_window_settings(window["settings"])
        except CycleConfigError as err:
            raise DeviceError(str(err)) from err
    return {
        "cycle": cycle,
        "name": name,
        "entity": entity,
        "enabled": bool(data.get("enabled", True)),
        "mode": "schedule",
        "settings": {},
        "windows": windows,
        "outside_behavior": "leave",
        "outside_settings": {},
        "entry_behavior": "none",
        "entry_settings": {},
        "exit_action": "none",
        "exit_settings": {},
        "away_action": "none",
        "away_settings": {},
        "skip_behavior": "none",
        "lead_actions": normalize_lead_actions(data.get("lead_actions") or []),
        "exit_actions": normalize_exit_actions(data.get("exit_actions") or []),
        "suspend_windows_during_native": False,
        "guard": guard,
        "safety": {
            **{k: v for k, v in safety.items() if k not in ("class", "acks")},
            "class": "appliance",
            "acks": [dict(a) for a in safety.get("acks") or []],
        },
    }


LEAD_FAILURE_POLICIES = ("notify_before_entry", "ignore")
MAX_LEAD_MINUTES = 24 * 60
MAX_RETRY_MINUTES = 12 * 60


def _target_entity(raw: Mapping[str, Any]) -> str:
    target = raw.get("target") or {}
    entity = target.get("entity") if isinstance(target, Mapping) else None
    if not entity:
        raise DeviceError(f"An action needs a target entity: {raw!r}")
    return str(entity)


def _action_name(raw: Mapping[str, Any]) -> str:
    action = str(raw.get("action", "")).strip()
    if not action:
        raise DeviceError(f"An action needs an action name: {raw!r}")
    return action


def _verify(raw: Mapping[str, Any]) -> dict[str, Any] | None:
    verify = raw.get("verify")
    if not verify:
        return None
    if not verify.get("entity") or "state" not in verify:
        raise DeviceError("verify needs an entity and a state")
    timeout = verify.get("timeout_seconds", 60)
    if not isinstance(timeout, (int, float)) or not 0 < timeout <= 600:
        raise DeviceError("verify.timeout_seconds must be between 1 and 600")
    return {
        "entity": str(verify["entity"]),
        "state": str(verify["state"]),
        "timeout_seconds": timeout,
    }


def _unique_ids(actions: list[dict[str, Any]], prefix: str) -> list[dict[str, Any]]:
    seen: set[str] = set()
    for number, action in enumerate(actions, start=1):
        action["id"] = str(action.get("id") or f"{prefix}{number}")
        if action["id"] in seen:
            raise DeviceError(f"Duplicate action id {action['id']}")
        seen.add(action["id"])
    return actions


def normalize_lead_actions(actions: Sequence[Mapping[str, Any]]) -> list[dict[str, Any]]:
    """Actions that run *before* Shabbat starts (spec 10א.6), e.g. a native Sabbath mode."""
    result = []
    for raw in actions:
        minutes = raw.get("lead_minutes", 20)
        if not isinstance(minutes, (int, float)) or not 1 <= minutes <= MAX_LEAD_MINUTES:
            raise DeviceError(f"lead_minutes must be between 1 and {MAX_LEAD_MINUTES}")
        result.append(
            {
                "id": raw.get("id"),
                "target": {"entity": _target_entity(raw)},
                "action": _action_name(raw),
                "data": dict(raw.get("data") or {}),
                "lead_minutes": int(minutes),
                "verify": _verify(raw),
                "on_fail": _choice(
                    raw.get("on_fail", "notify_before_entry"), LEAD_FAILURE_POLICIES, "on_fail"
                ),
            }
        )
    return _unique_ids(result, "lead")


def normalize_exit_actions(actions: Sequence[Mapping[str, Any]]) -> list[dict[str, Any]]:
    """Actions that run *after* Shabbat ends, retried until they work (cloud devices)."""
    result = []
    for raw in actions:
        retry = raw.get("retry_until_minutes", 15)
        if not isinstance(retry, (int, float)) or not 0 <= retry <= MAX_RETRY_MINUTES:
            raise DeviceError(f"retry_until_minutes must be between 0 and {MAX_RETRY_MINUTES}")
        result.append(
            {
                "id": raw.get("id"),
                "target": {"entity": _target_entity(raw)},
                "action": _action_name(raw),
                "data": dict(raw.get("data") or {}),
                "retry_until_minutes": int(retry),
                "restore": bool(raw.get("restore", False)),
                "verify": _verify(raw),
            }
        )
    return _unique_ids(result, "exit")


def make_device_id(name: str, existing: Sequence[str]) -> str:
    base = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_") or "device"
    candidate, counter = base, 2
    while candidate in existing:
        candidate = f"{base}_{counter}"
        counter += 1
    return candidate
