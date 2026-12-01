"""Cycle record and phase evaluation (pure logic, no Home Assistant imports).

A *cycle* is one Shabbat or Yom Tov block, from the "are we home?" question to the
exit. The record is latched when the cycle starts, because the Jewish calendar
sensors move on to next week exactly when Shabbat ends.

Rules implemented here (spec sections 5.7, 6.1 and 6.6):

* Entry happens when ``now >= entry_at``. Offsets are already folded into it.
* Exit happens only when ``now >= exit_at`` **and** ``issur_melacha`` is off. If it
  is still on (Shabbat followed by a holiday, multi-day holidays) the block is
  extended instead of finishing.
* If ``issur_melacha`` is unknown at exit time we hold for a grace period, then exit.
"""

from __future__ import annotations

from dataclasses import dataclass, field, replace
from datetime import datetime, timedelta, tzinfo
from enum import StrEnum
from typing import Any

DEFAULT_UNKNOWN_GRACE_MINUTES = 30


class Plan(StrEnum):
    """Whether the household is home for this Shabbat."""

    UNKNOWN = "unknown"
    HOME = "home"
    AWAY = "away"


class PlanSource(StrEnum):
    """Who or what decided the plan."""

    MANUAL = "manual"
    ANSWER = "answer"
    AUTO_PRESENCE = "auto_presence"
    POLICY = "policy"


class Phase(StrEnum):
    """State machine phases (spec section 6)."""

    IDLE = "idle"
    ASKING = "asking"
    DECIDED_HOME = "decided_home"
    DECIDED_AWAY = "decided_away"
    CHECKLIST = "checklist"
    ACTIVE = "active"
    WAITING_EXIT = "waiting_exit"


@dataclass
class CycleRecord:
    """The latched facts about one Shabbat / Yom Tov block."""

    cycle_id: str
    candle_lighting: datetime
    havdalah: datetime
    entry_at: datetime
    exit_at: datetime
    plan: Plan = Plan.UNKNOWN
    plan_source: PlanSource | None = None
    answered_by: str | None = None
    asked_at: datetime | None = None
    reminded_at: datetime | None = None
    consistency_asked_at: datetime | None = None
    consistency_resolved: bool = False
    checklist_sent_at: datetime | None = None
    away_executed: bool = False
    extended: bool = False
    skips: dict[str, str] = field(default_factory=dict)
    # Last state commanded per zone / device ("zone:<id>" -> "on" / "off" / a settings
    # signature). A command is only sent when the desired state differs (spec 9.2).
    sent: dict[str, str] = field(default_factory=dict)
    # When the zones were last evaluated. A zone acts when its dial changed anywhere in
    # (last_tick, now], so a boundary is never missed just because nobody looked at that
    # exact minute, and an entry override lasts until the dial next changes.
    last_tick: datetime | None = None
    # Counters for the quiet-time summary sent when Shabbat ends.
    actions_done: int = 0
    failures: list[str] = field(default_factory=list)
    preflight_done: bool = False
    # The phase last published, so a restart does not repeat the entry work.
    last_phase: str = "idle"
    # Set for a rehearsal ("test cycle"): live entities, faults, snapshot, start time.
    test: dict[str, Any] | None = None

    def to_dict(self) -> dict[str, Any]:
        """Serialize for storage."""

        def iso(value: datetime | None) -> str | None:
            return value.isoformat() if value else None

        return {
            "cycle_id": self.cycle_id,
            "candle_lighting": iso(self.candle_lighting),
            "havdalah": iso(self.havdalah),
            "entry_at": iso(self.entry_at),
            "exit_at": iso(self.exit_at),
            "plan": self.plan.value,
            "plan_source": self.plan_source.value if self.plan_source else None,
            "answered_by": self.answered_by,
            "asked_at": iso(self.asked_at),
            "reminded_at": iso(self.reminded_at),
            "consistency_asked_at": iso(self.consistency_asked_at),
            "consistency_resolved": self.consistency_resolved,
            "checklist_sent_at": iso(self.checklist_sent_at),
            "away_executed": self.away_executed,
            "extended": self.extended,
            "skips": dict(self.skips),
            "sent": dict(self.sent),
            "last_tick": iso(self.last_tick),
            "actions_done": self.actions_done,
            "failures": list(self.failures),
            "preflight_done": self.preflight_done,
            "last_phase": self.last_phase,
            "test": dict(self.test) if self.test else None,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> CycleRecord:
        """Rebuild from storage."""

        def parse(value: str | None) -> datetime | None:
            return datetime.fromisoformat(value) if value else None

        return cls(
            cycle_id=data["cycle_id"],
            candle_lighting=datetime.fromisoformat(data["candle_lighting"]),
            havdalah=datetime.fromisoformat(data["havdalah"]),
            entry_at=datetime.fromisoformat(data["entry_at"]),
            exit_at=datetime.fromisoformat(data["exit_at"]),
            plan=Plan(data.get("plan", Plan.UNKNOWN)),
            plan_source=PlanSource(data["plan_source"]) if data.get("plan_source") else None,
            answered_by=data.get("answered_by"),
            asked_at=parse(data.get("asked_at")),
            reminded_at=parse(data.get("reminded_at")),
            consistency_asked_at=parse(data.get("consistency_asked_at")),
            consistency_resolved=bool(data.get("consistency_resolved", False)),
            checklist_sent_at=parse(data.get("checklist_sent_at")),
            away_executed=bool(data.get("away_executed", False)),
            extended=bool(data.get("extended", False)),
            skips=dict(data.get("skips", {})),
            sent=dict(data.get("sent", {})),
            last_tick=parse(data.get("last_tick")),
            actions_done=int(data.get("actions_done", 0)),
            failures=list(data.get("failures", [])),
            preflight_done=bool(data.get("preflight_done", False)),
            last_phase=str(data.get("last_phase", "idle")),
            test=dict(data["test"]) if data.get("test") else None,
        )


def build_cycle(
    candle_lighting: datetime,
    havdalah: datetime,
    *,
    entry_offset_min: int = 0,
    exit_offset_min: int = 0,
    tz: tzinfo,
) -> CycleRecord:
    """Latch a new cycle. ``cycle_id`` is the local date of candle lighting."""
    if candle_lighting.tzinfo is None or havdalah.tzinfo is None:
        raise ValueError("Cycle times must be timezone aware")
    entry_at = candle_lighting + timedelta(minutes=entry_offset_min)
    exit_at = havdalah + timedelta(minutes=exit_offset_min)
    if exit_at <= entry_at:
        raise ValueError("Cycle exit must be after entry")
    return CycleRecord(
        cycle_id=candle_lighting.astimezone(tz).date().isoformat(),
        candle_lighting=candle_lighting,
        havdalah=havdalah,
        entry_at=entry_at,
        exit_at=exit_at,
    )


def extend_cycle(
    cycle: CycleRecord, new_havdalah: datetime, *, exit_offset_min: int = 0
) -> CycleRecord:
    """Extend a block that is still in effect (Shabbat followed by a holiday)."""
    new_exit = new_havdalah + timedelta(minutes=exit_offset_min)
    if new_exit <= cycle.exit_at:
        raise ValueError("Extension must move the exit forward")
    return replace(cycle, havdalah=new_havdalah, exit_at=new_exit, extended=True)


@dataclass(frozen=True)
class Evaluation:
    """Result of evaluating a cycle at a point in time."""

    phase: Phase
    ask_due: bool = False  # in the ask window, plan unknown, not asked yet
    decision_due: bool = False  # plan still unknown and the decision point has passed
    extend: bool = False  # exit time reached but issur_melacha still on
    finished: bool = False  # the block is over: run exit tasks


def evaluate(
    cycle: CycleRecord,
    now: datetime,
    *,
    issur_melacha: bool | None,
    ask_hours_before: float,
    checklist_minutes_before: int,
    unknown_grace_minutes: int = DEFAULT_UNKNOWN_GRACE_MINUTES,
) -> Evaluation:
    """Compute the phase for ``cycle`` at ``now``. Pure function."""
    ask_at = cycle.entry_at - timedelta(hours=ask_hours_before)
    checklist_at = cycle.entry_at - timedelta(minutes=checklist_minutes_before)

    entered = now >= cycle.entry_at
    extend = False

    if now >= cycle.exit_at:
        if issur_melacha is True:
            extend = True
        elif issur_melacha is None and now < cycle.exit_at + timedelta(
            minutes=unknown_grace_minutes
        ):
            pass  # hold: we cannot tell whether a holiday continues
        else:
            return Evaluation(Phase.IDLE, finished=True)

    if not entered:
        if now < ask_at:
            return Evaluation(Phase.IDLE)
        if cycle.plan is Plan.UNKNOWN:
            return Evaluation(
                Phase.ASKING,
                ask_due=cycle.asked_at is None,
                decision_due=now >= checklist_at,
            )
        if cycle.plan is Plan.AWAY:
            return Evaluation(Phase.DECIDED_AWAY)
        phase = Phase.CHECKLIST if now >= checklist_at else Phase.DECIDED_HOME
        return Evaluation(phase)

    # Entry time has passed.
    if cycle.plan is Plan.UNKNOWN:
        return Evaluation(Phase.ASKING, decision_due=True, extend=extend)
    if cycle.plan is Plan.AWAY:
        return Evaluation(Phase.WAITING_EXIT, extend=extend)
    return Evaluation(Phase.ACTIVE, extend=extend)
