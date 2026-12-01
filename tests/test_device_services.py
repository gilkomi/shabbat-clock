"""Device switches, services, the what-will-happen preview, discovery and suggestions."""

from __future__ import annotations

import pytest
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from custom_components.shabbat_clock.cycle import Plan

from .conftest import at_helper as at
from .test_circuit_engine import House, move
from .test_device_engine import COOL_HOURS, ac_attrs, reach_entry, start


async def call(hass, service, response=False, **data):
    return await hass.services.async_call(
        "shabbat_clock", service, data, blocking=True, return_response=response
    )


# ----------------------------------------------------------------------- switches
async def test_each_device_gets_two_switches_that_follow_it(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    device = c.devices.create_device({"name": "Salon AC", "entity": ac, "windows": COOL_HOURS})
    await hass.async_block_till_done()
    registry = er.async_get(hass)
    enabled = registry.async_get("switch.shabbat_clock_salon_ac_enabled")
    this_shabbat = registry.async_get("switch.shabbat_clock_salon_ac_active_this_shabbat")
    assert enabled and this_shabbat
    assert hass.states.get(this_shabbat.entity_id).state == "on"

    # (the stand-in gadgets replace the switch services, so call the entities themselves)
    switches = hass.data["entity_components"]["switch"]
    await switches.get_entity(this_shabbat.entity_id).async_turn_off()
    assert c.is_device_skipped(device.id)
    await switches.get_entity(enabled.entity_id).async_turn_off()
    assert c.devices.get_device(device.id).enabled is False

    c.devices.delete_device(device.id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert registry.async_get(enabled.entity_id) is None


async def test_skip_device_service(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    device = c.devices.create_device({"name": "AC", "entity": ac})
    await call(hass, "skip_device", device=device.id)
    assert c.is_device_skipped(device.id)
    await call(hass, "skip_device", device=device.id, skipped=False)
    assert not c.is_device_skipped(device.id)
    with pytest.raises(HomeAssistantError):
        await call(hass, "skip_device", device="nope")


# ----------------------------------------------------------------------- run now
async def test_run_device_and_run_zone_apply_the_state_wanted_now(hass, jewish_calendar, freezer):
    house = House(hass)
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "plug", "off")
    device = c.devices.create_device(
        {"name": "Plug", "entity": plug, "mode": "always", "settings": {"on": True}}
    )
    zone = c.engine.create_zone(
        {"name": "Main", "on_ranges": [{"from": "00:00", "to": "24:00"}]},
        rooms=[house.living.id],
    )
    await call(hass, "run_device", device=device.id)
    await call(hass, "run_zone", zone=zone.id)
    assert hass.states.get("switch.plug").state == "on"
    assert hass.states.get("light.big").state == "on"
    with pytest.raises(ServiceValidationError):
        await call(hass, "run_device", device="nope")


# ----------------------------------------------------------------------- preview
async def test_simulate_lists_every_planned_change_in_order(hass, jewish_calendar, freezer):
    house = House(hass)
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    c.devices.create_device({"name": "AC", "entity": ac, "windows": COOL_HOURS})
    c.engine.create_zone(
        {"name": "Main", "on_ranges": [{"from": "09:00", "to": "21:00"}]},
        rooms=[house.living.id],
    )
    await move(hass, freezer, c, at(30, 16, 5))
    result = await call(hass, "simulate", response=True)
    events = result["events"]
    assert result["plan"] == "home"
    times = [e["at"] for e in events]
    assert times == sorted(times)
    assert [(e["name"], e["what"], e["reason"]) for e in events if e["kind"] == "zone"] == [
        ("Main", "on", "entry"),
        ("Main", "off", "schedule"),
        ("Main", "on", "schedule"),  # 09:00 on Saturday
    ]
    ac_events = [e for e in events if e["kind"] == "device"]
    assert [e["reason"] for e in ac_events] == ["entry", "schedule", "schedule", "schedule"]
    assert "temperature=24" in ac_events[1]["what"]
    assert "temperature=26" in ac_events[2]["what"]
    assert not any(call_ for call_ in g.calls)  # nothing was operated


async def test_simulate_honours_skips_and_away(hass, jewish_calendar, freezer):
    house = House(hass)
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    device = c.devices.create_device({"name": "AC", "entity": ac, "windows": COOL_HOURS})
    await c.async_set_device_skip(device.id, True)
    await move(hass, freezer, c, at(30, 16, 5))
    events = (await call(hass, "simulate", response=True))["events"]
    assert [(e["reason"], e["what"]) for e in events if e["kind"] == "device"] == [
        ("skipped", "hvac_mode=off")
    ]
    await c.async_set_plan(Plan.AWAY)
    events = (await call(hass, "simulate", response=True))["events"]
    assert {e["reason"] for e in events} == {"away"}
    assert any(e["kind"] == "light" for e in events) and house


async def test_simulate_without_a_cycle_is_empty(hass, jewish_calendar, freezer):
    c, _g = await start(hass, jewish_calendar, freezer)
    c.cycle = None
    assert (await call(hass, "simulate", response=True))["events"] == []


# ----------------------------------------------------------------------- discovery
async def test_discovery_lists_supported_entities_only(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    g.add("climate", "salon", "off", **ac_attrs())
    g.add("cover", "shutter", "open", current_position=100)
    g.add("siren", "alarm", "off")
    g.add("light", "lamp", "off")
    used = g.add("switch", "plug", "off")
    c.devices.create_device({"name": "Plug", "entity": used})
    found = (await call(hass, "discover_devices", response=True))["entities"]
    by_id = {item["entity_id"]: item for item in found}
    assert set(by_id) == {"climate.salon", "cover.shutter", "switch.plug"}
    assert by_id["switch.plug"]["in_use"] is True and by_id["climate.salon"]["in_use"] is False
    assert by_id["cover.shutter"]["default_safety"] == "motion"


async def test_native_mode_is_suggested_by_name_in_several_languages(
    hass, jewish_calendar, freezer
):
    _c, g = await start(hass, jewish_calendar, freezer)
    registry = er.async_get(hass)
    appliance = dr.async_get(hass).async_get_or_create(
        config_entry_id=g.owner.entry_id, identifiers={("test", "oven")}
    )
    main = g.add("switch", "oven_power", "off")
    registry.async_update_entity(
        registry.async_get_entity_id("switch", "test", "oven_power"), device_id=appliance.id
    )
    for name, original in (
        ("sabbath_mode", "Sabbath mode"),
        ("hebrew", "מצב שבת"),
        ("light", "Child lock"),
    ):
        g.add("switch", name, "off")
        entity_id = registry.async_get_entity_id("switch", "test", name)
        registry.async_update_entity(entity_id, device_id=appliance.id, original_name=original)
    result = await call(hass, "suggest_native_actions", response=True, entity=main)
    assert {s["entity_id"] for s in result["suggestions"]} == {
        "switch.sabbath_mode",
        "switch.hebrew",
    }
    assert {s["action"] for s in result["suggestions"]} == {"turn_on"}
    assert (await call(hass, "suggest_native_actions", response=True, entity="nope"))[
        "suggestions"
    ] == []


async def test_entry_still_works_with_switches_present(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "plug", "on")
    c.devices.create_device({"name": "Plug", "entity": plug})
    await reach_entry(hass, freezer, c)
    assert hass.states.get("switch.plug").state == "off"
