"""Tests for the cycle record and phase evaluation."""

from __future__ import annotations

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import pytest

from custom_components.shabbat_clock.cycle import (
    CycleRecord,
    Phase,
    Plan,
    PlanSource,
    build_cycle,
    evaluate,
    extend_cycle,
)

TZ = ZoneInfo("Asia/Jerusalem")


def local(day: int, hour: int, minute: int = 0) -> datetime:
    """A local time in the week of 30 Oct 2026 (Friday) / 31 Oct (Saturday)."""
    return datetime(2026, 10, day, hour, minute, tzinfo=TZ)


# The 30-31 Oct 2026 Shabbat in Tel Aviv: candle lighting 16:35, havdalah 17:29.
CANDLE = local(30, 16, 35)
HAVDALAH = local(31, 17, 29)


def make(**kwargs) -> CycleRecord:
    return build_cycle(CANDLE, HAVDALAH, tz=TZ, **kwargs)


def ev(cycle: CycleRecord, now: datetime, *, issur: bool | None = True, **kwargs):
    params = {"ask_hours_before": 3, "checklist_minutes_before": 30}
    params.update(kwargs)
    return evaluate(cycle, now, issur_melacha=issur, **params)


def test_build_cycle_uses_local_date_and_offsets() -> None:
    cycle = make(entry_offset_min=-10, exit_offset_min=20)
    assert cycle.cycle_id == "2026-10-30"
    assert cycle.entry_at == CANDLE - timedelta(minutes=10)
    assert cycle.exit_at == HAVDALAH + timedelta(minutes=20)


def test_build_cycle_validates() -> None:
    with pytest.raises(ValueError):
        build_cycle(CANDLE.replace(tzinfo=None), HAVDALAH, tz=TZ)
    with pytest.raises(ValueError):
        build_cycle(HAVDALAH, CANDLE, tz=TZ)


def test_serialization_roundtrip() -> None:
    cycle = make()
    cycle.plan = Plan.HOME
    cycle.plan_source = PlanSource.ANSWER
    cycle.answered_by = "gil"
    cycle.asked_at = local(30, 13, 35)
    cycle.skips = {"main": "off"}
    restored = CycleRecord.from_dict(cycle.to_dict())
    assert restored == cycle


def test_idle_before_the_ask_window() -> None:
    result = ev(make(), local(30, 13, 0))
    assert result.phase is Phase.IDLE
    assert not result.ask_due


def test_asking_when_plan_unknown() -> None:
    cycle = make()
    result = ev(cycle, local(30, 13, 35))
    assert result.phase is Phase.ASKING
    assert result.ask_due
    assert not result.decision_due


def test_not_asked_twice() -> None:
    cycle = make()
    cycle.asked_at = local(30, 13, 35)
    assert not ev(cycle, local(30, 14, 0)).ask_due


def test_decision_due_at_checklist_time_without_answer() -> None:
    result = ev(make(), local(30, 16, 5))
    assert result.phase is Phase.ASKING
    assert result.decision_due


def test_home_goes_decided_then_checklist() -> None:
    cycle = make()
    cycle.plan = Plan.HOME
    assert ev(cycle, local(30, 14, 0)).phase is Phase.DECIDED_HOME
    assert ev(cycle, local(30, 16, 5)).phase is Phase.CHECKLIST


def test_away_plan() -> None:
    cycle = make()
    cycle.plan = Plan.AWAY
    assert ev(cycle, local(30, 15, 0)).phase is Phase.DECIDED_AWAY
    assert ev(cycle, local(30, 17, 0)).phase is Phase.WAITING_EXIT


def test_entry_makes_it_active() -> None:
    cycle = make()
    cycle.plan = Plan.HOME
    assert ev(cycle, local(30, 16, 34)).phase is Phase.CHECKLIST
    assert ev(cycle, local(30, 16, 35)).phase is Phase.ACTIVE
    assert ev(cycle, local(31, 3, 0)).phase is Phase.ACTIVE


def test_entry_with_unknown_plan_requires_a_decision() -> None:
    result = ev(make(), local(30, 17, 0))
    assert result.phase is Phase.ASKING
    assert result.decision_due


def test_entry_offset_is_respected_even_when_issur_melacha_is_on() -> None:
    cycle = make(entry_offset_min=10)
    cycle.plan = Plan.HOME
    assert ev(cycle, local(30, 16, 40), issur=True).phase is Phase.CHECKLIST
    assert ev(cycle, local(30, 16, 45), issur=True).phase is Phase.ACTIVE


def test_exit_when_issur_melacha_is_off() -> None:
    cycle = make()
    cycle.plan = Plan.HOME
    result = ev(cycle, local(31, 17, 29), issur=False)
    assert result.finished
    assert result.phase is Phase.IDLE


def test_does_not_exit_before_exit_time() -> None:
    cycle = make()
    cycle.plan = Plan.HOME
    result = ev(cycle, local(31, 17, 28), issur=False)
    assert not result.finished
    assert result.phase is Phase.ACTIVE


def test_positive_exit_offset_waits_even_if_issur_melacha_is_off() -> None:
    cycle = make(exit_offset_min=15)
    cycle.plan = Plan.HOME
    assert not ev(cycle, local(31, 17, 35), issur=False).finished
    assert ev(cycle, local(31, 17, 44), issur=False).finished


def test_shabbat_followed_by_holiday_extends_instead_of_exiting() -> None:
    cycle = make()
    cycle.plan = Plan.HOME
    result = ev(cycle, local(31, 17, 30), issur=True)
    assert result.extend
    assert not result.finished
    assert result.phase is Phase.ACTIVE


def test_extend_cycle_moves_exit_forward() -> None:
    cycle = make()
    new_havdalah = datetime(2026, 11, 1, 17, 28, tzinfo=TZ)
    extended = extend_cycle(cycle, new_havdalah, exit_offset_min=5)
    assert extended.extended
    assert extended.exit_at == new_havdalah + timedelta(minutes=5)
    assert extended.entry_at == cycle.entry_at
    with pytest.raises(ValueError):
        extend_cycle(extended, HAVDALAH)


def test_unknown_issur_melacha_holds_then_exits_after_grace() -> None:
    cycle = make()
    cycle.plan = Plan.HOME
    held = ev(cycle, local(31, 17, 40), issur=None)
    assert not held.finished
    assert held.phase is Phase.ACTIVE
    assert ev(cycle, local(31, 18, 0), issur=None).finished


def test_away_plan_extends_too() -> None:
    cycle = make()
    cycle.plan = Plan.AWAY
    result = ev(cycle, local(31, 17, 30), issur=True)
    assert result.extend
    assert result.phase is Phase.WAITING_EXIT
