"""Tests for the 96-pin dial helpers."""

from __future__ import annotations

import pytest

from custom_components.shabbat_clock.dial import (
    FULL_DAY,
    format_hhmm,
    minutes_to_next_change,
    normalize_ranges,
    parse_hhmm,
    pin_at,
    pins_to_ranges,
    ranges_to_pins,
)


def test_parse_and_format() -> None:
    assert parse_hhmm("00:00") == 0
    assert parse_hhmm("09:15") == 555
    assert parse_hhmm("24:00") == 1440
    assert format_hhmm(555) == "09:15"
    assert format_hhmm(1440) == "00:00"


@pytest.mark.parametrize("bad", ["", "9", "25:00", "24:30", "12:60", "ab:cd", "-1:00"])
def test_parse_rejects_bad_values(bad: str) -> None:
    with pytest.raises(ValueError):
        parse_hhmm(bad)


def test_range_that_wraps_midnight() -> None:
    pins = ranges_to_pins([{"from": "09:00", "to": "01:00"}])
    assert pin_at(pins, 9 * 60)
    assert pin_at(pins, 23 * 60 + 59)
    assert pin_at(pins, 0)
    assert pin_at(pins, 60 - 1)
    assert not pin_at(pins, 60)
    assert not pin_at(pins, 8 * 60 + 59)
    assert sum(pins) == (24 - 9 + 1) * 4  # 09:00..24:00 plus 00:00..01:00


def test_full_day_and_empty() -> None:
    assert ranges_to_pins(FULL_DAY) == [True] * 96
    assert ranges_to_pins([]) == [False] * 96
    assert pins_to_ranges([True] * 96) == FULL_DAY
    assert pins_to_ranges([False] * 96) == []


def test_from_equal_to_is_empty() -> None:
    assert ranges_to_pins([{"from": "10:00", "to": "10:00"}]) == [False] * 96


def test_end_at_midnight_is_same_as_24() -> None:
    a = ranges_to_pins([{"from": "16:00", "to": "00:00"}])
    b = ranges_to_pins([{"from": "16:00", "to": "24:00"}])
    assert a == b
    assert sum(a) == 8 * 4


def test_rounding_to_nearest_pin() -> None:
    pins = ranges_to_pins([{"from": "09:07", "to": "09:53"}])  # -> 09:00..10:00
    assert pins_to_ranges(ranges_to_pins([{"from": "09:07", "to": "09:52"}])) == [
        {"from": "09:00", "to": "09:45"}
    ]
    assert pins_to_ranges(pins) == [{"from": "09:00", "to": "10:00"}]
    pins = ranges_to_pins([{"from": "09:08", "to": "09:37"}])  # -> 09:15..09:30
    assert pins_to_ranges(pins) == [{"from": "09:15", "to": "09:30"}]


def test_roundtrip_is_canonical_and_merges() -> None:
    ranges = [
        {"from": "20:00", "to": "22:00"},
        {"from": "22:00", "to": "23:00"},  # adjacent, merges
        {"from": "05:00", "to": "06:30"},
    ]
    assert normalize_ranges(ranges) == [
        {"from": "05:00", "to": "06:30"},
        {"from": "20:00", "to": "23:00"},
    ]


def test_wrapping_range_roundtrip() -> None:
    ranges = [{"from": "23:00", "to": "07:00"}]
    assert normalize_ranges(ranges) == ranges


def test_two_ranges_with_wrap_merge_at_midnight() -> None:
    ranges = [{"from": "22:00", "to": "00:00"}, {"from": "00:00", "to": "02:00"}]
    assert normalize_ranges(ranges) == [{"from": "22:00", "to": "02:00"}]


def test_pins_length_is_validated() -> None:
    with pytest.raises(ValueError):
        pins_to_ranges([True] * 95)


def test_minutes_to_next_change() -> None:
    pins = ranges_to_pins([{"from": "09:00", "to": "01:00"}])
    # at 00:50 the pin turns off at 01:00
    assert minutes_to_next_change(pins, 50) == 10
    # at 08:50 it turns on at 09:00
    assert minutes_to_next_change(pins, 8 * 60 + 50) == 10
    # in the middle of a slot the remaining time counts down
    assert minutes_to_next_change(pins, 8 * 60 + 55) == 5


def test_minutes_to_next_change_constant() -> None:
    assert minutes_to_next_change([True] * 96, 0) is None
    assert minutes_to_next_change([False] * 96, 500) is None


def test_changed_between_detects_a_boundary_anywhere_in_the_gap() -> None:
    pins = ranges_to_pins([{"from": "20:00", "to": "23:00"}])
    from custom_components.shabbat_clock.dial import changed_between

    assert not changed_between(pins, 19 * 60, 30)  # 19:00 to 19:30: nothing
    assert changed_between(pins, 19 * 60 + 59, 1)  # crosses 20:00
    assert changed_between(pins, 19 * 60 + 59, 4 * 60)  # crosses both 20:00 and 23:00
    assert not changed_between(pins, 21 * 60, 90)  # inside the range
    assert changed_between(pins, 22 * 60 + 45, 20)  # crosses 23:00
    assert not changed_between(pins, 5 * 60, 0)
    assert changed_between(pins, 5 * 60, 10_000)  # long gap: one lap, finds changes
    assert not changed_between([True] * 96, 0, 10_000)
    assert not changed_between([False] * 96, 0, 10_000)
