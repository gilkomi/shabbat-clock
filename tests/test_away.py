"""Not home: every light goes off, once, whatever the zones say (spec section 10)."""

from __future__ import annotations

from custom_components.shabbat_clock.cycle import Phase, Plan

from .conftest import at_helper as at
from .test_circuit_engine import House, go, main_zone, move


def all_on(hass, house) -> None:
    for item in house.lights.values():
        hass.states.async_set(item.entity_id, "on")


async def away_cycle(hass, jewish_calendar, freezer, house, **settings):
    c = await go(hass, jewish_calendar, freezer, at(30, 14), **settings)
    c.engine.create_zone(*[main_zone(house)[0]], rooms=main_zone(house)[1][:1])
    await c.async_set_plan(Plan.AWAY)
    return c


async def test_every_light_goes_off_at_entry_even_without_a_zone(hass, jewish_calendar, freezer):
    house = House(hass)
    all_on(hass, house)
    c = await away_cycle(hass, jewish_calendar, freezer, house)
    await move(hass, freezer, c, at(30, 16, 5))
    assert set(house.snapshot(hass).values()) == {"on"}  # nothing before Shabbat
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.WAITING_EXIT
    assert set(house.snapshot(hass).values()) == {"off"}  # including the unzoned kitchen
    assert c.cycle.away_executed
    assert c.cycle.actions_done == 4


async def test_it_happens_once(hass, jewish_calendar, freezer):
    house = House(hass)
    all_on(hass, house)
    c = await away_cycle(hass, jewish_calendar, freezer, house)
    await move(hass, freezer, c, at(30, 16, 35))
    house.calls.clear()
    hass.states.async_set("light.big", "on")  # someone switches one on by hand
    await move(hass, freezer, c, at(30, 17, 0))
    await move(hass, freezer, c, at(31, 9, 0))
    assert house.calls == []
    assert house.state(hass, "big") == "on"  # not fought over


async def test_the_zones_and_their_dials_do_nothing_when_away(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await away_cycle(hass, jewish_calendar, freezer, house)
    await move(hass, freezer, c, at(30, 16, 35))
    await move(hass, freezer, c, at(31, 9, 0))  # the dial would switch on here
    assert set(house.snapshot(hass).values()) == {"off"}
    assert all(state == "off" for state, _ in house.calls)


async def test_excluded_lights_are_left_alone(hass, jewish_calendar, freezer):
    house = House(hass)
    all_on(hass, house)
    c = await away_cycle(
        hass,
        jewish_calendar,
        freezer,
        house,
        away_lights_exclude=[],
    )
    c.store.update_settings({"away_lights_exclude": [house.lights["lamp"].id]})
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "lamp") == "on"
    assert house.state(hass, "big") == "off"


async def test_it_can_be_turned_off_entirely(hass, jewish_calendar, freezer):
    house = House(hass)
    all_on(hass, house)
    c = await away_cycle(hass, jewish_calendar, freezer, house, away_off_all_lights=False)
    await move(hass, freezer, c, at(30, 16, 35))
    assert set(house.snapshot(hass).values()) == {"on"}


async def test_on_decision_switches_off_at_once_and_again_at_entry(hass, jewish_calendar, freezer):
    house = House(hass)
    all_on(hass, house)
    c = await go(hass, jewish_calendar, freezer, at(30, 14), away_timing="on_decision")
    await c.async_set_plan(Plan.AWAY)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert set(house.snapshot(hass).values()) == {"off"}  # immediately
    assert not c.cycle.away_executed  # but the entry pass is still to come

    hass.states.async_set("light.big", "on")  # switched on again before Shabbat
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "big") == "off"
    assert c.cycle.away_executed


async def test_on_decision_does_nothing_if_the_plan_is_changed_back(hass, jewish_calendar, freezer):
    house = House(hass)
    all_on(hass, house)
    c = await go(hass, jewish_calendar, freezer, at(30, 14), away_timing="on_decision")
    await c.async_set_plan(Plan.AWAY)
    await hass.async_block_till_done(wait_background_tasks=True)
    await c.async_set_plan(Plan.HOME)
    house.calls.clear()
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.ACTIVE  # normal Shabbat: the zones run
    assert all(state == "on" for state, _ in house.calls)  # nothing was switched off


async def test_a_restart_does_not_repeat_it(hass, jewish_calendar, freezer):
    house = House(hass)
    all_on(hass, house)
    c = await away_cycle(hass, jewish_calendar, freezer, house)
    await move(hass, freezer, c, at(30, 16, 35))
    entry = c.entry
    hass.states.async_set("light.big", "on")
    house.calls.clear()
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert house.calls == []


async def test_dry_run_logs_the_lights_that_would_go_off(hass, jewish_calendar, freezer):
    house = House(hass)
    all_on(hass, house)
    c = await away_cycle(hass, jewish_calendar, freezer, house, dry_run=True)
    await move(hass, freezer, c, at(30, 16, 35))
    assert set(house.snapshot(hass).values()) == {"on"}
    logged = [e for e in c.store.data["log"] if e["event"] == "dry_run_action"]
    assert logged and sorted(logged[0]["targets"]) == sorted(f"light.{n}" for n in house.lights)


async def test_preview_lists_what_would_go_off_by_room(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await away_cycle(hass, jewish_calendar, freezer, house)
    preview = c.engine.away_preview()
    assert preview["enabled"]
    assert sorted(preview["rooms"]["Living Room"]) == ["light.big", "light.lamp", "light.small"]
    assert preview["rooms"]["Kitchen"] == ["light.kitchen"]
    assert preview["protected"] == []

    c.store.update_settings({"away_lights_exclude": [house.lights["kitchen"].id]})
    preview = c.engine.away_preview()
    assert preview["protected"] == ["light.kitchen"]
    assert "Kitchen" not in preview["rooms"]
