"""More coordinator behaviour: settings, offsets, presence signals, latching."""

from __future__ import annotations

from datetime import timedelta

import pytest

from custom_components.shabbat_clock.cycle import Phase, Plan
from custom_components.shabbat_clock.store import RevisionConflictError

from .conftest import CANDLE, HAVDALAH, at_helper, make_entry, phone, set_calendar


async def setup(hass, jewish_calendar, freezer, when, *, phones=None, issur=False, **settings):
    freezer.move_to(when)
    set_calendar(hass, jewish_calendar, issur=issur)
    entry = make_entry(phones, **settings)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry, entry.runtime_data


async def test_numbers_mirror_settings_and_move_a_latched_cycle(
    hass, jewish_calendar, freezer
) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at_helper(30, 12))
    assert c.cycle.entry_at == CANDLE
    assert float(hass.states.get("number.shabbat_clock_entry_offset").state) == 0

    await hass.services.async_call(
        "number",
        "set_value",
        {"entity_id": "number.shabbat_clock_entry_offset", "value": -10},
        blocking=True,
    )
    assert c.store.settings["entry_offset_min"] == -10
    assert c.cycle.entry_at == CANDLE - timedelta(minutes=10)  # the latched cycle follows

    await hass.services.async_call(
        "number",
        "set_value",
        {"entity_id": "number.shabbat_clock_exit_offset", "value": 15},
        blocking=True,
    )
    assert c.cycle.exit_at == HAVDALAH + timedelta(minutes=15)


async def test_offset_does_not_move_entry_once_shabbat_started(
    hass, jewish_calendar, freezer
) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at_helper(30, 17))
    assert c.phase is Phase.ACTIVE
    entry_before = c.cycle.entry_at
    await c.async_update_settings({"entry_offset_min": 30})
    assert c.cycle.entry_at == entry_before


async def test_settings_revision_conflict(hass, jewish_calendar, freezer) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at_helper(26, 12))
    revision = c.store.settings_revision
    await c.async_update_settings({"ask_hours_before": 4}, expected_revision=revision)
    with pytest.raises(RevisionConflictError):
        await c.async_update_settings({"ask_hours_before": 5}, expected_revision=revision)
    assert c.store.settings["ask_hours_before"] == 4


async def test_extra_presence_signal_makes_a_phone_home(hass, jewish_calendar, freezer) -> None:
    hass.states.async_set("device_tracker.gil", "not_home")
    hass.states.async_set("binary_sensor.wifi_gil", "on")
    freezer.move_to(at_helper(30, 10))
    p = phone("gil", "device_tracker.gil", extra_presence_entities=["binary_sensor.wifi_gil"])
    _, c = await setup(hass, jewish_calendar, freezer, at_helper(30, 17), phones=[p])
    assert hass.states.get("binary_sensor.shabbat_clock_anyone_home").state == "on"
    assert c.cycle.plan is Plan.HOME


async def test_phone_going_unavailable_is_logged_once(hass, jewish_calendar, freezer) -> None:
    hass.states.async_set("device_tracker.gil", "home")
    _, c = await setup(
        hass,
        jewish_calendar,
        freezer,
        at_helper(26, 12),
        phones=[phone("gil", "device_tracker.gil")],
    )
    hass.states.async_set("device_tracker.gil", "unavailable")
    await c.async_refresh()
    await c.async_refresh()
    hass.states.async_set("device_tracker.gil", "home")
    await c.async_refresh()
    events = [e["event"] for e in c.store.data["log"] if e["event"].startswith("phone_")]
    assert events.count("phone_unavailable") == 1
    assert events.count("phone_recovered") == 1


async def test_sensors_flipping_to_next_week_do_not_touch_the_latched_cycle(
    hass, jewish_calendar, freezer
) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at_helper(30, 17))
    latched = (c.cycle.entry_at, c.cycle.exit_at)
    # The calendar already reports next week while Shabbat is still on.
    set_calendar(
        hass,
        jewish_calendar,
        candle=CANDLE + timedelta(days=7),
        havdalah=HAVDALAH + timedelta(days=7),
        issur=True,
    )
    freezer.move_to(at_helper(31, 12))
    await c.async_refresh()
    assert (c.cycle.entry_at, c.cycle.exit_at) == latched
    assert c.phase is Phase.ACTIVE
