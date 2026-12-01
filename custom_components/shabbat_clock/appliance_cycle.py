"""Appliance cycles: start a dishwasher / washer / dryer run inside a time window (spec 10א.14).

A cycle device is *not* held to a wanted state. Each of its windows says "one run may start
here". Starting it is a short, guarded procedure:

1. wait for the window, then check that the appliance is **ready** (door closed, idle ...);
2. run the **prepare steps** (power on, choose a program), each one verified;
3. send the **start** command (the device's own entity: a button, switch, script or scene);
4. check the run really **started**; if not, try again until the window closes;
5. follow it until it has **finished**, then run the optional after-finish steps.

The appliance's own delayed start is never used: this integration is the timer. Nothing here
knows a manufacturer: every entity is chosen by the user and referred to by registry id.

The state of each run is kept in the cycle record (``cycle.sent``) so a restart neither
repeats a start nor forgets a run in progress. Nothing here raises into the caller.
"""

from __future__ import annotations

import json
import logging
from collections.abc import Mapping, Sequence
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any

from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

    from .actuator import Actuator
    from .cycle import CycleRecord
    from .devices import Device
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)

# What the device's own entity may be, and the service that starts the run.
START_SERVICES: dict[str, str] = {
    "button": "press",
    "input_button": "press",
    "switch": "turn_on",
    "input_boolean": "turn_on",
    "script": "turn_on",
    "scene": "turn_on",
}
# What a prepare / after-finish step may do (kept deliberately small).
STEP_SERVICES: dict[str, frozenset[str]] = {
    "switch": frozenset({"turn_on", "turn_off"}),
    "input_boolean": frozenset({"turn_on", "turn_off"}),
    "button": frozenset({"press"}),
    "input_button": frozenset({"press"}),
    "select": frozenset({"select_option"}),
    "input_select": frozenset({"select_option"}),
    "number": frozenset({"set_value"}),
    "input_number": frozenset({"set_value"}),
    "script": frozenset({"turn_on"}),
    "scene": frozenset({"turn_on"}),
}
CONDITION_KEYS = ("state", "in", "not_in", "above", "below")
WINDOW_SETTING_KEYS = frozenset({"program"})
UNREADABLE = frozenset({"unavailable", "unknown"})
PROGRAM_TOKEN = "{{program}}"

DEFAULT_RETRY_MINUTES = 10
DEFAULT_MAX_STARTS = 2
DEFAULT_MAX_RUNTIME_MINUTES = 240
DEFAULT_STABLE_MINUTES = 10
MAX_STARTS_LIMIT = 6
MAX_RETRY_MINUTES = 120
MAX_RUNTIME_LIMIT = 24 * 60
MAX_START_ATTEMPTS = 3  # sends per window, whether or not they took
STEP_VERIFY_SECONDS = 20

# Run states. A window with no record is "waiting".
WAITING = "waiting"
SENT = "sent"  # start command sent, waiting to see that it took
RUNNING = "running"
FINISHED = "finished"
MISSED = "missed"
DRY = "dry_run"
TERMINAL = frozenset({FINISHED, MISSED, DRY})


class CycleConfigError(ValueError):
    """The ``cycle`` section of a device is not valid."""


# ----------------------------------------------------------------------- configuration
def _number(raw: Mapping[str, Any], key: str, default: float, low: float, high: float) -> float:
    value = raw.get(key, default)
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not low <= value <= high:
        raise CycleConfigError(f"cycle.{key} must be a number between {low:g} and {high:g}")
    return value


def normalize_condition(raw: Any, label: str) -> dict[str, Any]:
    """One test on an entity: ``{"entity", <one of state/in/not_in/above/below>}``."""
    if not isinstance(raw, Mapping) or not raw.get("entity"):
        raise CycleConfigError(f"{label} needs an entity")
    keys = [key for key in CONDITION_KEYS if key in raw]
    if len(keys) != 1:
        raise CycleConfigError(f"{label} needs exactly one of {list(CONDITION_KEYS)}")
    key = keys[0]
    value = raw[key]
    if key in ("in", "not_in"):
        if not isinstance(value, Sequence) or isinstance(value, str) or not value:
            raise CycleConfigError(f"{label}.{key} must be a list of states")
        value = [str(item) for item in value]
    elif key == "state":
        value = str(value)
    elif isinstance(value, bool) or not isinstance(value, (int, float)):
        raise CycleConfigError(f"{label}.{key} must be a number")
    result: dict[str, Any] = {"entity": str(raw["entity"]), key: value}
    if raw.get("label"):
        result["label"] = str(raw["label"])[:40]
    return result


def normalize_step(raw: Any, label: str) -> dict[str, Any]:
    if not isinstance(raw, Mapping) or not raw.get("entity") or not raw.get("action"):
        raise CycleConfigError(f"{label} needs an entity and an action")
    step: dict[str, Any] = {
        "entity": str(raw["entity"]),
        "action": str(raw["action"]),
        "data": dict(raw.get("data") or {}),
    }
    verify = raw.get("verify")
    if verify:
        timeout = verify.get("timeout_seconds", STEP_VERIFY_SECONDS)
        if (
            "state" not in verify
            or isinstance(timeout, bool)
            or not isinstance(timeout, (int, float))
            or not 0 < timeout <= 300
        ):
            raise CycleConfigError(f"{label}.verify needs a state and a timeout up to 300 seconds")
        step["verify"] = {
            "entity": str(verify.get("entity") or raw["entity"]),
            "state": str(verify["state"]),
            "timeout_seconds": timeout,
        }
    return step


def normalize_cycle(raw: Any) -> dict[str, Any] | None:
    """Validate the ``cycle`` section (``None`` when the device is not an appliance cycle)."""
    if not raw:
        return None
    if not isinstance(raw, Mapping):
        raise CycleConfigError("cycle must be an object")
    ready = [
        normalize_condition(c, f"cycle.ready_when[{i}]")
        for i, c in enumerate(raw.get("ready_when") or [])
    ]
    if not ready:
        raise CycleConfigError("cycle.ready_when needs at least one condition")
    result: dict[str, Any] = {
        "prepare_steps": [
            normalize_step(s, f"cycle.prepare_steps[{i}]")
            for i, s in enumerate(raw.get("prepare_steps") or [])
        ],
        "ready_when": ready,
        "started_when": None,
        "finished_when": None,
        "after_finish_steps": [
            normalize_step(s, f"cycle.after_finish_steps[{i}]")
            for i, s in enumerate(raw.get("after_finish_steps") or [])
        ],
        "retry_every_minutes": int(
            _number(raw, "retry_every_minutes", DEFAULT_RETRY_MINUTES, 1, MAX_RETRY_MINUTES)
        ),
        "max_starts_per_shabbat": int(
            _number(raw, "max_starts_per_shabbat", DEFAULT_MAX_STARTS, 1, MAX_STARTS_LIMIT)
        ),
        "max_runtime_minutes": int(
            _number(raw, "max_runtime_minutes", DEFAULT_MAX_RUNTIME_MINUTES, 10, MAX_RUNTIME_LIMIT)
        ),
    }
    if raw.get("started_when"):
        started = normalize_condition(raw["started_when"], "cycle.started_when")
        started["timeout_minutes"] = int(_number(raw["started_when"], "timeout_minutes", 5, 1, 60))
        result["started_when"] = started
    if raw.get("finished_when"):
        finished = normalize_condition(raw["finished_when"], "cycle.finished_when")
        finished["stable_minutes"] = _number(
            raw["finished_when"], "stable_minutes", DEFAULT_STABLE_MINUTES, 0, 120
        )
        result["finished_when"] = finished
    return result


def check_window_settings(settings: Mapping[str, Any]) -> None:
    unknown = set(settings) - WINDOW_SETTING_KEYS
    if unknown:
        raise CycleConfigError(f"cycle windows only accept 'program', got {sorted(unknown)}")
    program = settings.get("program")
    if program is not None and (not isinstance(program, str) or not program):
        raise CycleConfigError("program must be a non-empty text")


# ----------------------------------------------------------------------- conditions
def condition_holds(condition: Mapping[str, Any], state: Any) -> bool:
    """Whether a state satisfies a condition. An unreadable entity never satisfies one."""
    if state is None or state.state in UNREADABLE:
        return False
    value = state.state
    if "state" in condition:
        return value == condition["state"]
    if "in" in condition:
        return value in condition["in"]
    if "not_in" in condition:
        return value not in condition["not_in"]
    try:
        number = float(value)
    except (TypeError, ValueError):
        return False
    if "above" in condition:
        return number > condition["above"]
    return number < condition["below"]


def describe_condition(condition: Mapping[str, Any]) -> str:
    return str(condition.get("label") or condition["entity"])


# ----------------------------------------------------------------------- the runner
def run_key(device_id: str, window_id: str, day: str) -> str:
    return f"run:{device_id}:{window_id}:{day}"


def starts_key(device_id: str) -> str:
    return f"runs:{device_id}"


class ApplianceCycles:
    """Starts and follows appliance runs for the device engine."""

    def __init__(self, hass: HomeAssistant, store: ShabbatStore, actuator: Actuator) -> None:
        self.hass = hass
        self.store = store
        self.actuator = actuator

    # -- helpers --------------------------------------------------------------------
    def _entity_id(self, registry_id: str) -> str | None:
        entry = er.async_get(self.hass).entities.get_entry(registry_id)
        return entry.entity_id if entry else None

    def _state(self, registry_id: str) -> Any:
        entity_id = self._entity_id(registry_id)
        return self.hass.states.get(entity_id) if entity_id else None

    @staticmethod
    def _load(cycle: CycleRecord, key: str) -> dict[str, Any] | None:
        raw = cycle.sent.get(key)
        if not raw:
            return None
        try:
            data = json.loads(raw)
        except ValueError:
            return None
        return data if isinstance(data, dict) else None

    def _save(self, cycle: CycleRecord, key: str, record: dict[str, Any]) -> None:
        cycle.sent[key] = json.dumps(record, sort_keys=True)
        self.store.schedule_save()

    @staticmethod
    def starts_done(cycle: CycleRecord, device_id: str) -> int:
        try:
            return int(cycle.sent.get(starts_key(device_id), "0"))
        except ValueError:
            return 0

    @staticmethod
    def window_span(device: Device, minute: int, now: datetime) -> tuple[str, datetime, datetime]:
        """(day key, start, end) of the window containing ``minute`` (it may cross midnight)."""
        window = device.window_at(minute)
        assert window is not None
        local = dt_util.as_local(now)
        start_minute = _hhmm(window["from"])
        end_minute = _hhmm(window["to"])
        day = local.replace(hour=0, minute=0, second=0, microsecond=0)
        if start_minute > minute and end_minute <= start_minute:
            day -= timedelta(days=1)  # we are past midnight inside a window that began yesterday
        start = day + timedelta(minutes=start_minute)
        end = day + timedelta(minutes=end_minute)
        if end <= start:
            end += timedelta(days=1)
        return f"{day:%Y-%m-%d}", start, end

    def _muted(self, entity_ids: Sequence[str]) -> bool:
        return self.actuator.dry_run or any(self.actuator.is_muted(e) for e in entity_ids)

    # -- the main entry point ---------------------------------------------------------
    async def tick(self, cycle: CycleRecord, device: Device, minute: int, now: datetime) -> None:
        """One look at one appliance. Never raises."""
        try:
            await self._tick(cycle, device, minute, now)
        except Exception:
            _LOGGER.exception("Appliance cycle %s failed", device.id)
            self.store.log("cycle_error", device=device.id)

    async def _tick(self, cycle: CycleRecord, device: Device, minute: int, now: datetime) -> None:
        config = device.cycle
        assert config is not None
        self._close_open_runs(cycle, device, now)
        # runs already under way are followed even after their window has closed
        prefix = f"run:{device.id}:"
        for key in sorted(k for k in cycle.sent if k.startswith(prefix)):
            record = self._load(cycle, key)
            if record is None:
                continue
            if record.get("status") == SENT:
                self._check_started(cycle, device, config, key, record, now)
            elif record.get("status") == RUNNING:
                await self._follow(cycle, device, config, key, record, now)
        window = device.window_at(minute)
        if window is None:
            return
        day, _, end = self.window_span(device, minute, now)
        key = run_key(device.id, window["id"], day)
        record = self._load(cycle, key) or {"status": WAITING, "end": end.isoformat(), "tries": 0}
        if record["status"] == WAITING:
            await self._try_start(cycle, device, config, key, record, window, now)

    def _close_open_runs(self, cycle: CycleRecord, device: Device, now: datetime) -> None:
        """Runs whose window has closed without a verified start are missed; others keep going."""
        prefix = f"run:{device.id}:"
        for key in [k for k in cycle.sent if k.startswith(prefix)]:
            record = self._load(cycle, key)
            if record is None or record.get("status") in TERMINAL:
                continue
            end = dt_util.parse_datetime(record.get("end", ""))
            if end is None or now < end:
                continue
            if record["status"] in (WAITING, SENT):
                record["status"] = MISSED
                self._save(cycle, key, record)
                self.store.log("cycle_missed", device=device.id, window=key, tries=record["tries"])
                entity_id = self._entity_id(device.entity)
                if entity_id:
                    cycle.failures.append(entity_id)

    # -- starting -----------------------------------------------------------------------
    async def _try_start(
        self,
        cycle: CycleRecord,
        device: Device,
        config: Mapping[str, Any],
        key: str,
        record: dict[str, Any],
        window: Mapping[str, Any],
        now: datetime,
    ) -> None:
        window_id = window["id"]
        if self.starts_done(cycle, device.id) >= config["max_starts_per_shabbat"]:
            return
        if record["tries"] >= MAX_START_ATTEMPTS:
            return
        wait_until = dt_util.parse_datetime(record.get("next", "")) if record.get("next") else None
        if wait_until is not None and now < wait_until:
            return
        retry = timedelta(minutes=config["retry_every_minutes"])
        not_ready = [
            describe_condition(c)
            for c in config["ready_when"]
            if not condition_holds(c, self._state(c["entity"]))
        ]
        if not_ready:
            if record.get("not_ready") != not_ready:
                self.store.log("cycle_not_ready", device=device.id, missing=not_ready)
            record["not_ready"] = not_ready
            record["next"] = (now + retry).isoformat()
            self._save(cycle, key, record)
            return
        record.pop("not_ready", None)
        start_entity = self._entity_id(device.entity)
        if start_entity is None:
            self.store.log("cycle_entity_missing", device=device.id)
            return
        program = window.get("settings", {}).get("program")
        steps = [(s, self._entity_id(s["entity"])) for s in config["prepare_steps"]]
        involved = [e for _, e in steps if e] + [start_entity]
        if self._muted(involved):
            self.store.log(
                "dry_run_action",
                key=f"cycle:{device.id}",
                reason="cycle_start",
                state=f"program={program}",
                targets=involved,
            )
            record["status"] = DRY
            self._save(cycle, key, record)
            return
        record["tries"] += 1
        record["next"] = (now + retry).isoformat()
        self._save(cycle, key, record)  # saved first: a crash during the steps never double-starts
        for step, entity_id in steps:
            if entity_id is None or not await self._run_step(step, entity_id, program):
                self.store.log("cycle_step_failed", device=device.id, entity=step["entity"])
                return
        domain = start_entity.split(".", 1)[0]
        await self.actuator._call_service(
            domain, START_SERVICES[domain], {"entity_id": start_entity}
        )
        record["status"] = SENT
        record["sent_at"] = now.isoformat()
        record["program"] = program
        self._save(cycle, key, record)
        self.store.log("cycle_start_sent", device=device.id, window=window_id, program=program)
        self._check_started(cycle, device, config, key, record, now)

    async def _run_step(self, step: Mapping[str, Any], entity_id: str, program: str | None) -> bool:
        domain = entity_id.split(".", 1)[0]
        data = {k: _fill(v, program) for k, v in step["data"].items()}
        if any(v is None for v in data.values()):
            return False  # the step needs a program the window did not give
        await self.actuator._call_service(domain, step["action"], {**data, "entity_id": entity_id})
        verify = step.get("verify")
        if not verify:
            return True
        expected = _fill(verify["state"], program)
        watched = self._entity_id(verify["entity"])
        pause = 2.0 if self.actuator.verify_delay > 0 else 0.0
        rounds = max(1, int(verify["timeout_seconds"] / pause)) if pause else 3
        for _ in range(rounds):
            await self.actuator.wait(pause)
            current = self.hass.states.get(watched) if watched else None
            if current is not None and current.state == expected:
                return True
        return False

    # -- verifying the start ---------------------------------------------------------------
    def _check_started(
        self,
        cycle: CycleRecord,
        device: Device,
        config: Mapping[str, Any],
        key: str,
        record: dict[str, Any],
        now: datetime,
    ) -> None:
        condition = config["started_when"]
        sent_at = dt_util.parse_datetime(record["sent_at"]) or now
        # with nothing to check against, a sent command counts as a start
        if condition is None or condition_holds(condition, self._state(condition["entity"])):
            record["status"] = RUNNING
            record["started_at"] = now.isoformat()
            cycle.sent[starts_key(device.id)] = str(self.starts_done(cycle, device.id) + 1)
            self._save(cycle, key, record)
            self.store.log("cycle_started", device=device.id, key=key)
            return
        if now - sent_at >= timedelta(minutes=condition["timeout_minutes"]):
            record["status"] = WAITING  # it did not take: the next attempt follows the retry delay
            record.pop("sent_at", None)
            self._save(cycle, key, record)
            self.store.log("cycle_not_started", device=device.id, tries=record["tries"])

    # -- following a run ------------------------------------------------------------------
    async def _follow(
        self,
        cycle: CycleRecord,
        device: Device,
        config: Mapping[str, Any],
        key: str,
        record: dict[str, Any],
        now: datetime,
    ) -> None:
        condition = config["finished_when"]
        if condition is None:
            record["status"] = FINISHED
            self._save(cycle, key, record)
            await self._after_finish(cycle, device, config, record)
            return
        if condition_holds(condition, self._state(condition["entity"])):
            since = dt_util.parse_datetime(record.get("done_since", "")) or now
            record["done_since"] = since.isoformat()
            if now - since >= timedelta(minutes=condition["stable_minutes"]):
                record["status"] = FINISHED
                self._save(cycle, key, record)
                self.store.log("cycle_finished", device=device.id, key=key)
                await self._after_finish(cycle, device, config, record)
                return
        else:
            record.pop("done_since", None)
        started = dt_util.parse_datetime(record.get("started_at", "")) or now
        limit = timedelta(minutes=config["max_runtime_minutes"])
        if now - started >= limit and not record.get("overrun"):
            record["overrun"] = True
            self.store.log("cycle_overrun", device=device.id, key=key)
            entity_id = self._entity_id(device.entity)
            if entity_id:
                cycle.failures.append(entity_id)
        self._save(cycle, key, record)

    async def _after_finish(
        self,
        cycle: CycleRecord,
        device: Device,
        config: Mapping[str, Any],
        record: Mapping[str, Any],
    ) -> None:
        for step in config["after_finish_steps"]:
            entity_id = self._entity_id(step["entity"])
            if entity_id is None or self._muted([entity_id]):
                continue
            await self._run_step(step, entity_id, record.get("program"))

    def readiness(self, device: Device) -> dict[str, list[str]]:
        """Before Shabbat: which of the appliance's entities cannot be read, and which
        ready conditions are not met right now. Reads only, touches nothing."""
        config = device.cycle
        if config is None:
            return {"unavailable": [], "not_ready": []}
        unavailable: list[str] = []
        # The start button and the prepare steps may legitimately be unavailable while the
        # appliance is switched off (the steps bring them back), so only a missing entity counts.
        for registry_id in [device.entity, *(s["entity"] for s in config["prepare_steps"])]:
            entity_id = self._entity_id(registry_id)
            if entity_id is None or self.hass.states.get(entity_id) is None:
                unavailable.append(entity_id or registry_id)
        # What decides readiness and completion has to be readable.
        for registry_id in [
            *(c["entity"] for c in config["ready_when"]),
            *(c["entity"] for c in (config["started_when"], config["finished_when"]) if c),
        ]:
            entity_id = self._entity_id(registry_id)
            state = self.hass.states.get(entity_id) if entity_id else None
            if state is None or state.state in UNREADABLE:
                unavailable.append(entity_id or registry_id)
        not_ready = [
            describe_condition(c)
            for c in config["ready_when"]
            if self._state(c["entity"]) is not None
            and self._state(c["entity"]).state not in UNREADABLE
            and not condition_holds(c, self._state(c["entity"]))
        ]
        return {"unavailable": list(dict.fromkeys(unavailable)), "not_ready": not_ready}

    def problems(self, cycle: CycleRecord, device: Device) -> list[tuple[str, str]]:
        """After Shabbat: (kind, detail) for each run that was missed or ran far too long."""
        found: list[tuple[str, str]] = []
        prefix = f"run:{device.id}:"
        for key in sorted(k for k in cycle.sent if k.startswith(prefix)):
            record = self._load(cycle, key) or {}
            _, _, window_id, _ = key.split(":")
            if record.get("status") == MISSED:
                found.append(
                    ("cycle_missed", ", ".join(record.get("not_ready") or []) or window_id)
                )
            if record.get("overrun"):
                found.append(("cycle_overrun", window_id))
        return found

    def due_times(self, cycle: CycleRecord, device: Device) -> list[datetime]:
        """Moments the engine should wake for: a retry that is waiting, or a start to verify."""
        found: list[datetime] = []
        for key in cycle.sent:
            if not key.startswith(f"run:{device.id}:"):
                continue
            record = self._load(cycle, key)
            if record is None or record.get("status") in TERMINAL:
                continue
            for field_name in ("next", "end"):
                moment = dt_util.parse_datetime(record.get(field_name, ""))
                if moment is not None:
                    found.append(moment)
        return found

    # -- read model --------------------------------------------------------------------------
    def status_of(self, cycle: CycleRecord | None, device: Device) -> dict[str, Any]:
        """For the screens: the runs of one appliance and how many starts are left."""
        if cycle is None or device.cycle is None:
            return {"runs": [], "starts_done": 0}
        prefix = f"run:{device.id}:"
        runs = []
        for key in sorted(k for k in cycle.sent if k.startswith(prefix)):
            record = self._load(cycle, key) or {}
            _, _, window_id, day = key.split(":")
            runs.append(
                {
                    "window": window_id,
                    "day": day,
                    "status": record.get("status", WAITING),
                    "not_ready": record.get("not_ready", []),
                    "tries": record.get("tries", 0),
                }
            )
        return {
            "runs": runs,
            "starts_done": self.starts_done(cycle, device.id),
            "starts_max": device.cycle["max_starts_per_shabbat"],
        }


def _hhmm(text: str) -> int:
    hour, minute = text.split(":")
    return int(hour) * 60 + int(minute)


def _fill(value: Any, program: str | None) -> Any:
    """Replace the ``{{program}}`` token. ``None`` means the step needs a program it lacks."""
    if isinstance(value, str) and PROGRAM_TOKEN in value:
        return None if program is None else value.replace(PROGRAM_TOKEN, program)
    return value
