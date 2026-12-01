"""Device windows and behaviours: the pure part (no Home Assistant needed)."""

from __future__ import annotations

import pytest

from custom_components.shabbat_clock.devices import (
    Device,
    DeviceError,
    normalize_device_fields,
    normalize_windows,
)

OFF = {"on": False}


def window(start: str, end: str, **settings):
    return {"from": start, "to": end, "settings": settings or {"on": True}}


def device(**fields) -> Device:
    data = normalize_device_fields({"name": "AC", "entity": "abc", **fields})
    return Device(id="ac", revision=1, **data)


def test_windows_get_ids_and_a_canonical_form():
    result = normalize_windows([window("20:00", "23:00"), window("23:00", "06:00")])
    assert [w["id"] for w in result] == ["w1", "w2"]
    assert result[1]["from"] == "23:00" and result[1]["to"] == "06:00"


def test_overlapping_windows_are_rejected():
    with pytest.raises(DeviceError):
        normalize_windows([window("20:00", "23:00"), window("22:45", "02:00")])


def test_adjacent_windows_do_not_overlap():
    normalize_windows([window("20:00", "23:00"), window("23:00", "20:00")])


def test_times_off_the_quarter_hour_grid_are_rejected():
    with pytest.raises(DeviceError):
        normalize_windows([window("20:10", "23:00")])


def test_an_empty_window_is_rejected():
    with pytest.raises(DeviceError):
        normalize_windows([window("20:00", "20:00")])


def test_the_whole_day_is_a_window():
    d = device(windows=[window("00:00", "24:00", on=True)])
    assert d.desired_at(3 * 60, OFF).settings == {"on": True}
    assert d.desired_at(23 * 60 + 59, OFF).settings == {"on": True}


def test_a_window_may_pass_midnight():
    d = device(windows=[window("22:00", "02:00", on=True)])
    assert d.desired_at(23 * 60, OFF).kind == "set"
    assert d.desired_at(60, OFF).settings == {"on": True}
    assert d.desired_at(12 * 60, OFF).settings == OFF  # outside: off


def test_outside_behaviours():
    leave = device(windows=[window("20:00", "21:00")], outside_behavior="leave")
    assert leave.desired_at(12 * 60, OFF).kind == "leave"
    chosen = device(
        windows=[window("20:00", "21:00")],
        outside_behavior="set",
        outside_settings={"on": False, "note": 1},
    )
    assert chosen.desired_at(12 * 60, OFF).settings == {"on": False, "note": 1}


def test_always_mode_ignores_the_windows():
    d = device(mode="always", settings={"on": True})
    assert d.desired_at(3 * 60, OFF).settings == {"on": True}
    assert d.entry_desired(3 * 60, OFF).settings == {"on": True}


def test_entry_only_mode_does_nothing_between_entry_and_exit():
    d = device(mode="entry_only", entry_behavior="set", entry_settings={"on": False})
    assert d.desired_at(20 * 60, OFF).kind == "leave"
    assert d.entry_desired(16 * 60, OFF).settings == {"on": False}


def test_entry_follows_the_windows_by_default():
    d = device(windows=[window("16:00", "19:00", on=True)])
    assert d.entry_desired(16 * 60 + 30, OFF).settings == {"on": True}


def test_exit_and_away_and_skip():
    d = device(exit_action="set", exit_settings={"on": True}, away_action="none")
    assert d.exit_desired(OFF).settings == {"on": True}
    assert d.away_desired(OFF).kind == "leave"
    assert d.skip_desired(OFF, "off").settings == OFF
    assert d.skip_desired(OFF, "none").kind == "leave"


def test_signature_is_stable_regardless_of_key_order():
    a = device(windows=[window("20:00", "21:00", hvac_mode="cool", temperature=24)])
    b = device(windows=[window("20:00", "21:00", temperature=24, hvac_mode="cool")])
    assert a.desired_at(20 * 60, OFF).signature == b.desired_at(20 * 60, OFF).signature


def test_round_trip_through_a_dict():
    d = device(windows=[window("20:00", "21:00", on=True)], away_action="none")
    assert Device.from_dict(d.to_dict()) == d


@pytest.mark.parametrize(
    "bad",
    [
        {"name": ""},
        {"entity": ""},
        {"mode": "sometimes"},
        {"outside_behavior": "x"},
        {"guard": {"min_off_minutes": -1}},
        {"safety": {"class": "nuclear"}},
    ],
)
def test_bad_fields_are_rejected(bad):
    with pytest.raises(DeviceError):
        normalize_device_fields({"name": "AC", "entity": "abc", **bad})
