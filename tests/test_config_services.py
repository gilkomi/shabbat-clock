"""Creating zones and devices through services (administrators only)."""

from __future__ import annotations

import pytest
from homeassistant.core import Context
from homeassistant.exceptions import ServiceValidationError, Unauthorized

from .test_circuit_engine import House
from .test_device_engine import start


async def call(hass, service, data, *, user=None, response=True):
    context = Context(user_id=user.id) if user else None
    return await hass.services.async_call(
        "shabbat_clock", service, data, blocking=True, return_response=response, context=context
    )


async def test_zones_are_created_changed_and_deleted(hass, jewish_calendar, freezer):
    house = House(hass)
    c, _g = await start(hass, jewish_calendar, freezer)
    made = await call(
        hass,
        "save_zone",
        {
            "fields": {"name": "Centre", "on_ranges": [{"from": "17:00", "to": "01:00"}]},
            "rooms": [house.living.id, house.kitchen.id],
        },
    )
    assert made["zone"]["id"] == "centre" and len(made["rooms"]) == 2
    changed = await call(
        hass,
        "save_zone",
        {"id": "centre", "fields": {"name": "Centre"}, "rooms": [house.living.id]},
    )
    assert changed["zone"]["revision"] == 2 and changed["rooms"] == [house.living.id]
    with pytest.raises(ServiceValidationError):
        await call(hass, "save_zone", {"id": "centre", "fields": {}, "expected_revision": 9})
    await call(hass, "delete_zone", {"id": "centre"}, response=False)
    assert c.engine.zones == {}


async def test_a_light_without_a_room_can_be_given_a_zone(hass, jewish_calendar, freezer):
    house = House(hass)
    c, _g = await start(hass, jewish_calendar, freezer)
    await call(hass, "save_zone", {"fields": {"name": "Balcony"}})
    await call(hass, "set_light_zone", {"light": "light.lamp", "zone": "balcony"}, response=False)
    assert house.lights["lamp"].id in c.engine.light_override
    await call(hass, "set_light_zone", {"light": "light.lamp", "zone": ""}, response=False)
    assert house.lights["lamp"].id not in c.engine.light_override


async def test_devices_accept_entity_ids_and_actions(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    g.add("media_player", "tv", "on")
    g.add("switch", "mode", "off")
    result = await call(
        hass,
        "save_device",
        {
            "fields": {
                "name": "TV",
                "entity": "media_player.tv",
                "mode": "entry_only",
                "entry_behavior": "set",
                "entry_settings": {"on": False},
                "lead_actions": [
                    {"target": {"entity": "switch.mode"}, "action": "turn_on", "lead_minutes": 30}
                ],
            }
        },
    )
    device = result["device"]
    assert device["entity"] == g.registry.async_get("media_player.tv").id
    assert device["lead_actions"][0]["target"]["entity"] == g.registry.async_get("switch.mode").id
    listing = await call(hass, "list_config", {})
    assert [d["name"] for d in listing["devices"]] == ["TV"]
    await call(hass, "delete_device", {"id": device["id"]}, response=False)
    assert c.devices.devices == {}
    with pytest.raises(ServiceValidationError):
        await call(hass, "save_device", {"fields": {"name": "X", "entity": "switch.nope"}})


async def test_only_administrators_may_change_the_configuration(
    hass, jewish_calendar, freezer, hass_read_only_user, hass_admin_user
):
    _c, _g = await start(hass, jewish_calendar, freezer)
    with pytest.raises(Unauthorized):
        await call(hass, "save_zone", {"fields": {"name": "X"}}, user=hass_read_only_user)
    await call(hass, "save_zone", {"fields": {"name": "X"}}, user=hass_admin_user)
    # reading is open to everyone
    await call(hass, "list_config", {}, user=hass_read_only_user)
