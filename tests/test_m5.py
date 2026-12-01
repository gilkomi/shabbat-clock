"""Diagnostics, Repairs about the configuration, and export / import between houses."""

from __future__ import annotations

import json

from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import issue_registry as ir

from custom_components.shabbat_clock import diagnostics
from custom_components.shabbat_clock.const import DOMAIN

from .conftest import at_helper as at
from .test_circuit_engine import House, go, move
from .test_device_engine import Gadgets
from .test_websocket import api  # noqa: F401  (fixture)


async def test_diagnostics_carry_the_state_but_nothing_that_identifies_anyone(
    hass, jewish_calendar, freezer
):
    c = await go(hass, jewish_calendar, freezer, at(30, 14))
    house = House(hass)
    c.engine.create_zone({"name": "Gil's secret room"}, rooms=[house.living.id])
    gadgets = Gadgets(hass)
    plug = gadgets.add("switch", "private_plug", "on")
    c.devices.create_device({"name": "Plug", "entity": plug})
    c.store.data["phones"] = [
        {
            "id": "gil",
            "name": "Gil's phone",
            "notify": "notify.mobile_app_gils_phone",
            "device_tracker": "device_tracker.gils_phone",
            "device_id": "abc",
            "extra_presence_entities": ["binary_sensor.gil_wifi"],
            "language": "he",
            "channel": "mobile_app",
            "receive_notifications": True,
            "counts_for_presence": True,
        }
    ]
    report = await diagnostics.async_get_config_entry_diagnostics(hass, c.entry)
    text = json.dumps(report, ensure_ascii=False)
    for secret in ("Gil", "gils_phone", "gil_wifi", "private_plug", "secret room", "abc"):
        assert secret not in text, secret
    assert report["counts"]["phones"] == 1 and report["counts"]["zones"] == 1
    assert report["phones"] == [
        {
            "language": "he",
            "channel": "mobile_app",
            "receive_notifications": True,
            "counts_for_presence": True,
        }
    ]
    assert report["cycle"]["cycle_id"] == "2026-10-30"
    assert report["settings"]["dry_run"] is False
    assert report["log"]


def test_the_same_value_always_gets_the_same_label():
    first = diagnostics.redact({"name": "Gil", "other": {"name": "Gil"}})
    assert first["name"] == first["other"]["name"] != "Gil"
    assert diagnostics.redact({"revision": 3, "enabled": True}) == {"revision": 3, "enabled": True}


async def test_a_repair_warns_when_simulation_mode_is_on_close_to_shabbat(
    hass, jewish_calendar, freezer
):
    c = await go(hass, jewish_calendar, freezer, at(24, 10), dry_run=True)
    issues = ir.async_get(hass)
    assert issues.async_get_issue(DOMAIN, "dry_run_before_shabbat") is None  # far away still
    await move(hass, freezer, c, at(29, 18))  # the cycle is latched in this pass
    await c.async_refresh()  # and judged in the next one
    assert issues.async_get_issue(DOMAIN, "dry_run_before_shabbat") is not None
    await c.async_update_settings({"dry_run": False})
    assert issues.async_get_issue(DOMAIN, "dry_run_before_shabbat") is None


async def test_a_repair_names_rooms_that_no_longer_exist(hass, jewish_calendar, freezer):
    c = await go(hass, jewish_calendar, freezer, at(30, 14))
    house = House(hass)
    c.engine.create_zone({"name": "Main"}, rooms=[house.living.id])
    ar.async_get(hass).async_delete(house.living.id)
    await c.async_refresh()
    issue = ir.async_get(hass).async_get_issue(DOMAIN, "rooms_missing")
    assert issue is not None and house.living.id in issue.translation_placeholders["rooms"]
    c.engine.assign_room(house.living.id, None)
    await c.async_refresh()
    assert ir.async_get(hass).async_get_issue(DOMAIN, "rooms_missing") is None


async def test_export_leaves_out_people_and_import_skips_what_this_house_lacks(api, hass):  # noqa: F811
    house = House(hass)
    gadgets = Gadgets(hass)
    gadgets.add("switch", "plug", "on")
    await api.send("admin", "zone/save", fields={"name": "Main"}, rooms=[house.living.id])
    await api.send("admin", "device/save", fields={"name": "Plug", "entity": "switch.plug"})
    exported = (await api.send("admin", "config/export"))["result"]
    assert "phones" not in exported and "users" not in exported
    assert exported["checklist"]  # the default items travel as plain text

    foreign = json.loads(json.dumps(exported))
    foreign["room_zone"]["room_in_another_home"] = "main"
    foreign["light_override"]["light_in_another_home"] = None
    foreign["devices"][0]["entity"] = "id_of_an_entity_in_another_home"
    foreign["checklist"] = ["Candles", "  ", "Challah"]
    result = (await api.send("admin", "config/import", config=foreign))["result"]
    assert sorted(result["skipped"]) == [
        "device:plug",
        "light:light_in_another_home",
        "room:room_in_another_home",
    ]
    assert result["zones"] == 1 and result["devices"] == 0
    state = (await api.send("viewer", "get_state"))["result"]
    assert [i["summary"] for i in state["checklist"]] == ["Candles", "Challah"]
    assert state["zones"][0]["rooms"] == [house.living.id]
