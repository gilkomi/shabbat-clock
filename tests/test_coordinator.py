"""Integration tests: the full Shabbat timeline driven through Home Assistant."""

from __future__ import annotations

from datetime import datetime, timedelta

import pytest
from homeassistant.exceptions import HomeAssistantError
from pytest_homeassistant_custom_component.common import async_capture_events

from custom_components.shabbat_clock.const import (
    EVENT_ENTERED,
    EVENT_EXITED,
    EVENT_PLAN_CHANGED,
)
from custom_components.shabbat_clock.cycle import Phase, Plan, PlanSource

from .conftest import CANDLE, TZ, make_entry, phone, set_calendar


def at(day: int, hour: int, minute: int = 0) -> datetime:
    return datetime(2026, 10, day, hour, minute, tzinfo=TZ)


async def setup(hass, jewish_calendar, freezer, when, *, phones=None, issur=False, **settings):
    freezer.move_to(when)
    set_calendar(hass, jewish_calendar, issur=issur)
    entry = make_entry(phones, **settings)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry, entry.runtime_data


async def at_time(hass, freezer, coordinator, when, *, issur=None, jewish_calendar=None):
    freezer.move_to(when)
    if issur is not None and jewish_calendar is not None:
        hass.states.async_set(jewish_calendar["issur_melacha_in_effect"], "on" if issur else "off")
    await coordinator.async_refresh()
    await hass.async_block_till_done()


async def test_far_from_shabbat_nothing_is_latched(hass, jewish_calendar, freezer) -> None:
    _, coordinator = await setup(hass, jewish_calendar, freezer, at(26, 12))
    assert coordinator.cycle is None
    assert coordinator.phase is Phase.IDLE
    # the next entry is still shown, straight from the calendar
    assert coordinator.next_entry == CANDLE
    assert hass.states.get("sensor.shabbat_clock_phase").state == "idle"


async def test_full_shabbat_timeline(hass, jewish_calendar, freezer) -> None:
    entered = async_capture_events(hass, EVENT_ENTERED)
    exited = async_capture_events(hass, EVENT_EXITED)
    plan_changed = async_capture_events(hass, EVENT_PLAN_CHANGED)

    # Friday 14:00: inside the 3 hour ask window, nobody has answered.
    _, c = await setup(hass, jewish_calendar, freezer, at(30, 14))
    assert c.cycle is not None
    assert c.cycle.cycle_id == "2026-10-30"
    assert c.phase is Phase.ASKING
    assert c.cycle.asked_at is not None

    # 16:05 (30 minutes before): no answer and no presence data => safe default = home.
    await at_time(hass, freezer, c, at(30, 16, 5))
    assert c.cycle.plan is Plan.HOME
    assert c.cycle.plan_source is PlanSource.AUTO_PRESENCE
    assert c.phase is Phase.CHECKLIST
    assert len(plan_changed) == 1

    # 16:35: Shabbat begins.
    await at_time(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.ACTIVE
    assert hass.states.get("binary_sensor.shabbat_clock_active").state == "on"
    assert len(entered) == 1

    # Saturday 17:29, issur melacha off: the block ends and the cycle is cleared.
    await at_time(hass, freezer, c, at(31, 17, 29), issur=False, jewish_calendar=jewish_calendar)
    assert c.cycle is None
    assert c.phase is Phase.IDLE
    assert hass.states.get("binary_sensor.shabbat_clock_active").state == "off"
    assert len(exited) == 1
    assert c.store.data["last_finished_cycle"] == "2026-10-30"


async def test_exit_missed_by_the_sensor_is_still_caught(hass, jewish_calendar, freezer) -> None:
    """The 24 Oct failure: the exit must not depend on seeing an exact sensor moment."""
    _, c = await setup(hass, jewish_calendar, freezer, at(30, 17))
    assert c.cycle.plan is Plan.HOME  # decided by the safe default on first sight
    assert c.phase is Phase.ACTIVE
    # We never observe 17:29 itself; the next look is hours later.
    await at_time(hass, freezer, c, at(31, 22), issur=False, jewish_calendar=jewish_calendar)
    assert c.cycle is None
    assert c.phase is Phase.IDLE


async def test_shabbat_followed_by_holiday_is_extended(hass, jewish_calendar, freezer) -> None:
    exited = async_capture_events(hass, EVENT_EXITED)
    _, c = await setup(hass, jewish_calendar, freezer, at(30, 17))
    assert c.cycle.plan is Plan.HOME

    # At the nominal havdalah the holiday keeps issur melacha on, and the calendar now
    # reports a later havdalah.
    later = datetime(2026, 11, 1, 17, 28, tzinfo=TZ)
    hass.states.async_set(jewish_calendar["upcoming_havdalah"], later.isoformat())
    await at_time(hass, freezer, c, at(31, 17, 30), issur=True, jewish_calendar=jewish_calendar)
    assert c.cycle is not None
    assert c.cycle.extended
    assert c.cycle.exit_at == later
    assert c.phase is Phase.ACTIVE
    assert not exited

    await at_time(
        hass,
        freezer,
        c,
        datetime(2026, 11, 1, 17, 29, tzinfo=TZ),
        issur=False,
        jewish_calendar=jewish_calendar,
    )
    assert c.cycle is None
    assert len(exited) == 1


async def test_unknown_presence_never_means_away(hass, jewish_calendar, freezer) -> None:
    hass.states.async_set("device_tracker.gil", "unavailable")
    _, c = await setup(
        hass, jewish_calendar, freezer, at(30, 17), phones=[phone("gil", "device_tracker.gil")]
    )
    assert c.cycle.plan is Plan.HOME
    assert hass.states.get("binary_sensor.shabbat_clock_anyone_home").state == "unknown"


async def test_everyone_positively_away_means_away(hass, jewish_calendar, freezer) -> None:
    freezer.move_to(at(30, 10))
    hass.states.async_set("device_tracker.gil", "not_home")
    hass.states.async_set("device_tracker.chen", "work")
    freezer.move_to(at(30, 17))  # both have been away for hours
    _, c = await setup(
        hass,
        jewish_calendar,
        freezer,
        at(30, 17),
        phones=[phone("gil", "device_tracker.gil"), phone("chen", "device_tracker.chen")],
    )
    assert c.cycle.plan is Plan.AWAY
    assert c.phase is Phase.WAITING_EXIT
    assert hass.states.get("binary_sensor.shabbat_clock_anyone_home").state == "off"


async def test_one_phone_home_is_enough(hass, jewish_calendar, freezer) -> None:
    hass.states.async_set("device_tracker.gil", "home")
    hass.states.async_set("device_tracker.chen", "not_home")
    _, c = await setup(
        hass,
        jewish_calendar,
        freezer,
        at(30, 17),
        phones=[phone("gil", "device_tracker.gil"), phone("chen", "device_tracker.chen")],
    )
    assert c.cycle.plan is Plan.HOME
    assert hass.states.get("binary_sensor.shabbat_clock_anyone_home").state == "on"


async def test_plan_is_locked_after_entry(hass, jewish_calendar, freezer) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at(30, 17))
    assert c.phase is Phase.ACTIVE
    with pytest.raises(HomeAssistantError):
        await c.async_set_plan(Plan.AWAY)
    assert c.cycle.plan is Plan.HOME


async def test_first_answer_wins(hass, jewish_calendar, freezer) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at(30, 14))
    assert await c.async_set_plan(Plan.AWAY, source=PlanSource.ANSWER, by="gil")
    assert not await c.async_set_plan(Plan.HOME, source=PlanSource.ANSWER, by="chen")
    assert c.cycle.plan is Plan.AWAY
    assert c.cycle.answered_by == "gil"


async def test_plan_set_before_the_cycle_exists_is_applied_later(
    hass, jewish_calendar, freezer
) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at(26, 12))
    assert c.cycle is None
    await c.async_set_plan(Plan.AWAY)
    assert c.plan is Plan.AWAY
    await at_time(hass, freezer, c, at(29, 9))  # within 48 hours of entry
    assert c.cycle is not None
    assert c.cycle.plan is Plan.AWAY
    assert c.cycle.plan_source is PlanSource.MANUAL
    assert c.store.data["preset_plan"] is None
    events = [e["event"] for e in c.store.data["log"]]
    assert "preset_plan" in events
    assert any(e["event"] == "plan" and e.get("source") == "preset" for e in c.store.data["log"])


async def test_entry_offset_moves_the_window(hass, jewish_calendar, freezer) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at(30, 16, 40), entry_offset_min=10)
    assert c.cycle.entry_at == CANDLE + timedelta(minutes=10)
    assert c.phase is not Phase.ACTIVE
    await at_time(hass, freezer, c, at(30, 16, 45))
    assert c.phase is Phase.ACTIVE


async def test_restart_in_the_middle_of_shabbat(hass, jewish_calendar, freezer) -> None:
    entry, c = await setup(hass, jewish_calendar, freezer, at(30, 18))
    plan_before = c.cycle.plan
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert c._unsubs == []  # nothing left running after unload

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    restored = entry.runtime_data
    assert restored.cycle is not None
    assert restored.cycle.cycle_id == "2026-10-30"
    assert restored.cycle.plan is plan_before
    assert restored.phase is Phase.ACTIVE


async def test_dry_run_switch(hass, jewish_calendar, freezer) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at(26, 12))
    assert hass.states.get("switch.shabbat_clock_dry_run").state == "off"
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.shabbat_clock_dry_run"}, blocking=True
    )
    assert hass.states.get("switch.shabbat_clock_dry_run").state == "on"
    assert c.store.settings["dry_run"] is True


async def test_plan_select_entity(hass, jewish_calendar, freezer) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at(30, 14))
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": "select.shabbat_clock_plan", "option": "away"},
        blocking=True,
    )
    assert c.cycle.plan is Plan.AWAY
    assert hass.states.get("select.shabbat_clock_plan").state == "away"
