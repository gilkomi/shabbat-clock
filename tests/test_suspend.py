"""Pausing automations during Shabbat and giving them back afterwards."""

from __future__ import annotations

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.shabbat_clock.cycle import Phase, Plan

from .conftest import at_helper as at
from .test_circuit_engine import go, move


def make_automations(hass: HomeAssistant, **states: str) -> dict[str, str]:
    """Register automation entities and fake the automation services."""
    owner = MockConfigEntry(domain="test")
    owner.add_to_hass(hass)
    registry = er.async_get(hass)
    ids: dict[str, str] = {}
    for name, state in states.items():
        item = registry.async_get_or_create(
            "automation", "test", name, suggested_object_id=name, config_entry=owner
        )
        ids[name] = item.id
        hass.states.async_set(item.entity_id, state)
    calls: list[tuple[str, str, dict]] = []

    def handler(on: bool):
        async def run(call: ServiceCall) -> None:
            entity = call.data["entity_id"]
            calls.append(("on" if on else "off", entity, dict(call.data)))
            hass.states.async_set(entity, "on" if on else "off")

        return run

    hass.services.async_register("automation", "turn_on", handler(True))
    hass.services.async_register("automation", "turn_off", handler(False))
    hass.test_calls = calls  # type: ignore[attr-defined]
    return ids


async def test_listed_automations_are_paused_at_entry_and_back_after_exit(
    hass, jewish_calendar, freezer
):
    ids = make_automations(hass, sync="on", other="on", already_off="off")
    c = await go(
        hass,
        jewish_calendar,
        freezer,
        at(30, 14),
        suspend_automations=[ids["sync"], ids["already_off"]],
    )
    await move(hass, freezer, c, at(30, 16, 5))
    assert hass.states.get("automation.sync").state == "on"  # not before Shabbat

    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.ACTIVE
    assert hass.states.get("automation.sync").state == "off"
    assert hass.states.get("automation.other").state == "on"  # not listed: untouched
    assert hass.states.get("automation.already_off").state == "off"
    assert c.store.data["suspended_automations"] == [ids["sync"]]  # only what we turned off
    # the running actions are not cancelled
    assert hass.test_calls[0][2]["stop_actions"] is False

    hass.states.async_set("binary_sensor.jewish_calendar_test_issur_melacha_in_effect", "off")
    await move(hass, freezer, c, at(31, 17, 29))
    await hass.async_block_till_done(wait_background_tasks=True)
    assert hass.states.get("automation.sync").state == "on"
    assert hass.states.get("automation.already_off").state == "off"  # was off before: stays off
    assert c.store.data["suspended_automations"] == []


async def test_also_paused_when_nobody_is_home(hass, jewish_calendar, freezer):
    ids = make_automations(hass, sunset="on")
    c = await go(hass, jewish_calendar, freezer, at(30, 14), suspend_automations=[ids["sunset"]])
    await c.async_set_plan(Plan.AWAY)
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.WAITING_EXIT
    assert hass.states.get("automation.sunset").state == "off"


async def test_dry_run_leaves_automations_alone(hass, jewish_calendar, freezer):
    ids = make_automations(hass, sync="on")
    c = await go(
        hass,
        jewish_calendar,
        freezer,
        at(30, 14),
        suspend_automations=[ids["sync"]],
        dry_run=True,
    )
    await move(hass, freezer, c, at(30, 16, 35))
    assert hass.states.get("automation.sync").state == "on"
    assert hass.test_calls == []
    assert any(e["event"] == "dry_run_suspend" for e in c.store.data["log"])
    assert c.store.data["suspended_automations"] == []


async def test_a_restart_during_shabbat_keeps_them_paused(hass, jewish_calendar, freezer):
    ids = make_automations(hass, sync="on")
    c = await go(hass, jewish_calendar, freezer, at(30, 14), suspend_automations=[ids["sync"]])
    await move(hass, freezer, c, at(30, 17))
    assert hass.states.get("automation.sync").state == "off"
    entry = c.entry

    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert hass.states.get("automation.sync").state == "off"  # not given back mid-Shabbat
    assert entry.runtime_data.store.data["suspended_automations"] == [ids["sync"]]


async def test_restart_after_the_exit_gives_them_back(hass, jewish_calendar, freezer):
    ids = make_automations(hass, sync="on")
    c = await go(hass, jewish_calendar, freezer, at(30, 14), suspend_automations=[ids["sync"]])
    await move(hass, freezer, c, at(30, 17))
    entry = c.entry
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    hass.states.async_set("binary_sensor.jewish_calendar_test_issur_melacha_in_effect", "off")
    freezer.move_to(at(31, 19))  # Shabbat ended while Home Assistant was down
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert hass.states.get("automation.sync").state == "on"
    assert entry.runtime_data.store.data["suspended_automations"] == []


async def test_a_deleted_automation_is_skipped_and_logged(hass, jewish_calendar, freezer):
    c = await go(
        hass, jewish_calendar, freezer, at(30, 14), suspend_automations=["no-such-registry-id"]
    )
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.ACTIVE
    assert any(e["event"] == "suspend_unknown" for e in c.store.data["log"])


async def test_an_automation_the_user_turned_on_again_is_not_turned_off_twice(
    hass, jewish_calendar, freezer
):
    ids = make_automations(hass, sync="on")
    c = await go(hass, jewish_calendar, freezer, at(30, 14), suspend_automations=[ids["sync"]])
    await move(hass, freezer, c, at(30, 17))
    hass.states.async_set("automation.sync", "on")  # switched back on by hand
    hass.test_calls.clear()
    await move(hass, freezer, c, at(30, 22))
    assert hass.test_calls == []  # we only act at entry
