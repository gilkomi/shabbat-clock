"""Appliance cycles: the check before Shabbat and the alert after it (spec 10א.14.6)."""

from __future__ import annotations

from custom_components.shabbat_clock.cycle import Phase

from .conftest import at_helper as at
from .conftest import set_calendar
from .test_appliance_cycle import Dishwasher
from .test_device_engine import Gadgets
from .test_m2_notifications import Phones, move, start


async def ready_house(hass, jewish_calendar, freezer, **door):
    phones = Phones(hass)
    hass.states.async_set("device_tracker.gil", "home")
    hass.states.async_set("device_tracker.chen", "home")
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    dw = Dishwasher(hass, Gadgets(hass), **door)
    dw.create(c)
    return c, dw, phones


def codes(report) -> list[str]:
    return [p["code"] for p in report["problems"]]


async def test_a_ready_appliance_is_clean(hass, jewish_calendar, freezer):
    c, _, _ = await ready_house(hass, jewish_calendar, freezer)
    report = c.run_preflight()
    assert not [code for code in codes(report) if code.startswith("cycle_")]


async def test_an_open_door_is_reported_before_entry(hass, jewish_calendar, freezer):
    c, _, _ = await ready_house(hass, jewish_calendar, freezer, door="on")
    report = c.run_preflight()
    problem = next(p for p in report["problems"] if p["code"] == "cycle_not_ready")
    assert "Dishwasher" in problem["detail"] and "door_closed" in problem["detail"]


async def test_an_entity_that_does_not_answer_is_reported(hass, jewish_calendar, freezer):
    c, _, _ = await ready_house(hass, jewish_calendar, freezer)
    hass.states.async_set("sensor.dw_status", "unavailable")
    report = c.run_preflight()
    problem = next(p for p in report["problems"] if p["code"] == "cycle_unavailable")
    assert "sensor.dw_status" in problem["detail"]
    assert "cycle_not_ready" not in codes(report)  # unreadable is not the same as not ready


async def test_a_skipped_appliance_is_not_checked(hass, jewish_calendar, freezer):
    c, _, _ = await ready_house(hass, jewish_calendar, freezer, door="on")
    c.store.data["pending_skips"]["device:dishwasher"] = "off"
    assert not [code for code in codes(c.run_preflight()) if code.startswith("cycle_")]


async def test_a_missed_cycle_is_told_after_shabbat(hass, jewish_calendar, freezer):
    c, dw, phones = await ready_house(hass, jewish_calendar, freezer, door="on")
    await move(hass, freezer, c, at(30, 17))
    assert c.phase is Phase.ACTIVE
    await move(hass, freezer, c, at(30, 20, 40))
    await move(hass, freezer, c, at(30, 22, 40))
    phones.clear()
    set_calendar(hass, jewish_calendar, issur=False)
    await move(hass, freezer, c, at(31, 17, 29))
    await hass.async_block_till_done(wait_background_tasks=True)
    texts = [call.data.get("message") or "" for call in phones.everything]
    assert any("Dishwasher" in t and "door_closed" in t for t in texts)
    assert dw.calls == []


async def test_a_switched_off_appliance_with_a_dead_start_button_is_fine(
    hass, jewish_calendar, freezer
):
    c, _, _ = await ready_house(hass, jewish_calendar, freezer)
    hass.states.async_set("button.dw_start", "unavailable")  # how it looks while powered off
    hass.states.async_set("switch.dw_power", "off")
    assert not [code for code in codes(c.run_preflight()) if code.startswith("cycle_")]
