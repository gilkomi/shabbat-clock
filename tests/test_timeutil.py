"""Daylight saving time handling for wall-clock schedules."""

from __future__ import annotations

from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

import pytest

from custom_components.shabbat_clock.timeutil import (
    is_ambiguous,
    is_nonexistent,
    wall_clock_to_utc,
)

TZ = ZoneInfo("Asia/Jerusalem")


def test_normal_time() -> None:
    # 30 Oct 2026 is UTC+2 in Israel.
    assert wall_clock_to_utc(date(2026, 10, 30), 16 * 60 + 35, TZ) == datetime(
        2026, 10, 30, 14, 35, tzinfo=UTC
    )


def test_24_00_is_midnight_of_the_next_day() -> None:
    assert wall_clock_to_utc(date(2026, 10, 30), 1440, TZ) == wall_clock_to_utc(
        date(2026, 10, 31), 0, TZ
    )


def test_out_of_range() -> None:
    with pytest.raises(ValueError):
        wall_clock_to_utc(date(2026, 10, 30), 1441, TZ)
    with pytest.raises(ValueError):
        wall_clock_to_utc(date(2026, 10, 30), -1, TZ)


def test_spring_forward_gap_shifts_forward() -> None:
    # Israel DST starts Friday 27 March 2026: 02:00 -> 03:00, so 02:30 does not exist.
    day = date(2026, 3, 27)
    assert is_nonexistent(day, 2 * 60 + 30, TZ)
    resolved = wall_clock_to_utc(day, 2 * 60 + 30, TZ)
    assert resolved.astimezone(TZ).hour == 3  # shifted forward by the one hour gap
    assert not is_nonexistent(day, 3 * 60 + 30, TZ)


def test_fall_back_overlap_uses_first_occurrence() -> None:
    # Israel DST ends Sunday 25 Oct 2026: 02:00 -> 01:00, so 01:30 happens twice.
    day = date(2026, 10, 25)
    assert is_ambiguous(day, 60 + 30, TZ)
    first = wall_clock_to_utc(day, 60 + 30, TZ)
    assert first == datetime(2026, 10, 24, 22, 30, tzinfo=UTC)  # still on UTC+3
    assert not is_ambiguous(day, 3 * 60, TZ)


def test_ordinary_days_have_no_oddities() -> None:
    day = date(2026, 10, 30)
    assert not is_nonexistent(day, 2 * 60 + 30, TZ)
    assert not is_ambiguous(day, 60 + 30, TZ)
