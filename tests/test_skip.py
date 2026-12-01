"""Skipping a zone for one Shabbat, and the per-zone switches."""

from __future__ import annotations

import pytest
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er

from custom_components.shabbat_clock.cycle import Phase, Plan

from .conftest import at_helper as at
from .conftest import set_calendar
from .test_circuit_engine import House, go, main_zone, move, start_home

MAIN_ID = "main"


async def prepared(hass, jewish_calendar, freezer, house, **settings):
    c = await start_home(
        hass, jewish_calendar, freezer, house, zones=[main_zone(house)], **settings
    )
    return c


async def test_skip_with_off_switches_the_lights_off_at_entry_and_keeps_them_off(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    for item in house.lights.values():
        hass.states.async_set(item.entity_id, "on")
    c = await prepared(hass, jewish_calendar, freezer, house)
    await c.async_set_zone_skip(MAIN_ID, True)
    assert c.is_zone_skipped(MAIN_ID)
    assert c.zone_skip_behavior(MAIN_ID) == "off"  # the zone's default

    await move(hass, freezer, c, at(30, 16, 35))
    assert set(house.snapshot(hass).values()) == {"off"}
    house.calls.clear()
    await move(hass, freezer, c, at(31, 9, 0))  # the dial would switch on here
    assert house.calls == []


async def test_skip_with_none_leaves_the_lights_alone(hass, jewish_calendar, freezer):
    house = House(hass)
    hass.states.async_set("light.big", "on")
    c = await prepared(hass, jewish_calendar, freezer, house)
    await c.async_set_zone_skip(MAIN_ID, True, behavior="none")
    await move(hass, freezer, c, at(30, 16, 35))
    await move(hass, freezer, c, at(31, 9, 0))
    assert house.calls == []
    assert house.state(hass, "big") == "on"


async def test_bringing_the_zone_back_before_entry_restores_normal_behavior(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await c.async_set_zone_skip(MAIN_ID, True)
    await c.async_set_zone_skip(MAIN_ID, False)
    assert not c.is_zone_skipped(MAIN_ID)
    await move(hass, freezer, c, at(30, 16, 35))
    assert set(house.snapshot(hass).values()) == {"on"}


async def test_the_dial_is_untouched_by_a_skip(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    before = c.engine.get_zone(MAIN_ID)
    await c.async_set_zone_skip(MAIN_ID, True)
    assert c.engine.get_zone(MAIN_ID) == before


async def test_skips_are_locked_once_shabbat_starts(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.ACTIVE
    with pytest.raises(HomeAssistantError):
        await c.async_set_zone_skip(MAIN_ID, True)
    assert not c.is_zone_skipped(MAIN_ID)


async def test_a_skip_set_days_ahead_is_kept_until_the_cycle_exists(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await go(hass, jewish_calendar, freezer, at(26, 12))  # a week-end away: no cycle yet
    c.engine.create_zone(*[main_zone(house)[0]], rooms=main_zone(house)[1])
    assert c.cycle is None
    await c.async_set_zone_skip(MAIN_ID, True, by="gil")
    assert c.store.data["pending_skips"] == {"zone:main": "off"}

    await move(hass, freezer, c, at(29, 9))  # the cycle is latched
    assert c.cycle is not None
    assert c.cycle.skips == {"zone:main": "off"}
    assert c.store.data["pending_skips"] == {}  # moved, not duplicated
    assert c.is_zone_skipped(MAIN_ID)


async def test_the_skip_disappears_when_shabbat_ends(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await c.async_set_zone_skip(MAIN_ID, True)
    await move(hass, freezer, c, at(30, 16, 35))
    hass.states.async_set("binary_sensor.jewish_calendar_test_issur_melacha_in_effect", "off")
    await move(hass, freezer, c, at(31, 17, 29))
    assert c.cycle is None
    assert not c.is_zone_skipped(MAIN_ID)  # the next Shabbat starts active again

    # next week
    from datetime import timedelta

    from .conftest import CANDLE, HAVDALAH

    set_calendar(
        hass,
        jewish_calendar,
        candle=CANDLE + timedelta(days=7),
        havdalah=HAVDALAH + timedelta(days=7),
    )
    await move(hass, freezer, c, at(31, 20))
    from datetime import datetime

    from .conftest import TZ

    await move(hass, freezer, c, datetime(2026, 11, 5, 14, 0, tzinfo=TZ))
    assert c.cycle is not None
    assert c.cycle.skips == {}


async def test_a_skipped_zone_does_not_block_the_others(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    other = c.engine.create_zone({"name": "Other", "mode": "always_on"}, rooms=[])
    c.engine.set_light_override(house.lights["lamp"].id, other.id)
    await c.async_set_zone_skip(MAIN_ID, True, behavior="none")
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "lamp") == "on"
    assert house.state(hass, "big") == "off"


async def test_skipping_an_unknown_zone_is_an_error(hass, jewish_calendar, freezer):
    c = await go(hass, jewish_calendar, freezer, at(30, 14))
    with pytest.raises(HomeAssistantError):
        await c.async_set_zone_skip("nope", True)
    with pytest.raises(HomeAssistantError):
        c.engine.create_zone({"name": "X"})
        await c.async_set_zone_skip("x", True, behavior="sideways")


# ----------------------------------------------------------------------- the switches
def entity_id(hass, c, zone_id, key):
    return er.async_get(hass).async_get_entity_id(
        "switch", "shabbat_clock", f"{c.entry.entry_id}_zone_{zone_id}_{key}"
    )


async def test_each_zone_gets_two_switches(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await hass.async_block_till_done()
    enabled = entity_id(hass, c, MAIN_ID, "zone_enabled")
    this_shabbat = entity_id(hass, c, MAIN_ID, "zone_this_shabbat")
    assert enabled and this_shabbat
    assert hass.states.get(enabled).state == "on"
    assert hass.states.get(this_shabbat).state == "on"


async def test_the_this_shabbat_switch_skips_and_returns(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await hass.async_block_till_done()
    switch = entity_id(hass, c, MAIN_ID, "zone_this_shabbat")
    await hass.services.async_call("switch", "turn_off", {"entity_id": switch}, blocking=True)
    assert c.is_zone_skipped(MAIN_ID)
    assert hass.states.get(switch).state == "off"
    assert hass.states.get(switch).attributes["skip_behavior"] == "off"
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch}, blocking=True)
    assert not c.is_zone_skipped(MAIN_ID)
    assert hass.states.get(switch).state == "on"


async def test_the_enabled_switch_is_a_permanent_off_switch(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await hass.async_block_till_done()
    switch = entity_id(hass, c, MAIN_ID, "zone_enabled")
    await hass.services.async_call("switch", "turn_off", {"entity_id": switch}, blocking=True)
    assert not c.engine.get_zone(MAIN_ID).enabled
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.calls == []  # a disabled zone is never touched
    # and its dial is still there
    assert c.engine.get_zone(MAIN_ID).on_ranges == [{"from": "09:00", "to": "01:00"}]


async def test_switches_follow_zones_being_created_renamed_and_deleted(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await hass.async_block_till_done()
    extra = c.engine.create_zone({"name": "Reading"})
    await hass.async_block_till_done()
    switch = entity_id(hass, c, extra.id, "zone_this_shabbat")
    assert switch and hass.states.get(switch)
    assert "Reading" in hass.states.get(switch).attributes["friendly_name"]

    c.engine.update_zone(extra.id, {"name": "Study"})
    await hass.async_block_till_done()
    assert "Study" in hass.states.get(switch).attributes["friendly_name"]

    c.engine.delete_zone(extra.id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert hass.states.get(switch) is None
    assert entity_id(hass, c, extra.id, "zone_this_shabbat") is None  # gone from the registry


async def test_deleting_a_zone_drops_its_skip(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await c.async_set_zone_skip(MAIN_ID, True)
    c.engine.delete_zone(MAIN_ID)
    assert c.cycle.skips == {}


async def test_the_skip_service(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await prepared(hass, jewish_calendar, freezer, house)
    await hass.services.async_call(
        "shabbat_clock", "skip_circuit", {"zone": MAIN_ID, "behavior": "none"}, blocking=True
    )
    assert c.zone_skip_behavior(MAIN_ID) == "none"
    await hass.services.async_call(
        "shabbat_clock", "skip_circuit", {"zone": MAIN_ID, "skipped": False}, blocking=True
    )
    assert not c.is_zone_skipped(MAIN_ID)
    assert c.cycle.plan is Plan.HOME
