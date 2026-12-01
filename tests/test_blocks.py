"""Multi-day blocks: Yom Tov of two days, holiday + Shabbat, Shabbat + holiday.

Home Assistant's Jewish Calendar already reports one candle lighting and one havdalah
for a whole contiguous block. These tests pin down that our cycle treats such a block as
a single cycle: one entry, one exit, and nothing happening at the candle lighting or
havdalah in the middle.
"""

from __future__ import annotations

from datetime import datetime, timedelta

import pytest

from custom_components.shabbat_clock.cycle import Phase, Plan, build_cycle, evaluate

from .conftest import TZ


def block(first_candle: datetime, last_havdalah: datetime):
    cycle = build_cycle(first_candle, last_havdalah, tz=TZ)
    cycle.plan = Plan.HOME
    return cycle


def phases(cycle, start: datetime, hours: int, step_minutes: int = 30):
    now = start
    seen: list[tuple[datetime, Phase, bool]] = []
    while now <= start + timedelta(hours=hours):
        result = evaluate(
            cycle,
            now,
            issur_melacha=cycle.entry_at <= now < cycle.exit_at,
            ask_hours_before=3,
            checklist_minutes_before=30,
        )
        seen.append((now, result.phase, result.finished))
        now += timedelta(minutes=step_minutes)
    return seen


@pytest.mark.parametrize(
    ("name", "candle", "havdalah"),
    [
        (
            "two-day Yom Tov in the diaspora (Mon evening to Wed evening)",
            datetime(2026, 9, 21, 18, 0, tzinfo=TZ),
            datetime(2026, 9, 23, 19, 0, tzinfo=TZ),
        ),
        (
            "Yom Tov Thursday-Friday followed by Shabbat (Thu evening to Sat night)",
            datetime(2026, 4, 2, 18, 30, tzinfo=TZ),
            datetime(2026, 4, 4, 19, 40, tzinfo=TZ),
        ),
        (
            "Shabbat followed by Yom Tov (Fri evening to Sun night)",
            datetime(2026, 10, 2, 17, 50, tzinfo=TZ),
            datetime(2026, 10, 4, 18, 45, tzinfo=TZ),
        ),
    ],
)
def test_a_long_block_is_one_uninterrupted_active_stretch(name, candle, havdalah) -> None:
    cycle = block(candle, havdalah)
    seen = phases(
        cycle,
        candle - timedelta(hours=1),
        hours=int((havdalah - candle).total_seconds() // 3600) + 3,
    )

    active = [moment for moment, phase, _ in seen if phase is Phase.ACTIVE]
    assert active, name
    # contiguous: every sample between entry and exit is ACTIVE (no gap in the middle)
    inside = [phase for moment, phase, finished in seen if candle <= moment < havdalah]
    assert set(inside) == {Phase.ACTIVE}, name
    # exactly one finish, at or just after the final havdalah
    finishes = [moment for moment, _, finished in seen if finished]
    assert finishes, name
    assert havdalah <= finishes[0] <= havdalah + timedelta(minutes=30), name
    assert len(finishes) == len(seen) - seen.index(next(s for s in seen if s[2])), name


def test_a_block_that_the_calendar_reports_in_two_pieces_is_still_held() -> None:
    """If the first piece ends while issur melacha continues, we extend, not exit."""
    cycle = block(
        datetime(2026, 10, 2, 17, 50, tzinfo=TZ), datetime(2026, 10, 3, 18, 45, tzinfo=TZ)
    )
    result = evaluate(
        cycle,
        datetime(2026, 10, 3, 18, 50, tzinfo=TZ),
        issur_melacha=True,
        ask_hours_before=3,
        checklist_minutes_before=30,
    )
    assert result.extend
    assert not result.finished
    assert result.phase is Phase.ACTIVE
