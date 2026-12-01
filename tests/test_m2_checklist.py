"""M2: the shared checklist, its notifications and the reset after Shabbat."""

from __future__ import annotations

from homeassistant.components.todo import DATA_COMPONENT as TODO_DATA

from custom_components.shabbat_clock.cycle import Phase, Plan

from .conftest import at_helper as at
from .test_m2_notifications import Phones, move, start, tap

TODO = "todo.shabbat_clock_checklist"


def summaries(c) -> list[str]:
    return [item["summary"] for item in c.store.data["checklist"]["items"]]


def statuses(c) -> list[str]:
    return [item["status"] for item in c.store.data["checklist"]["items"]]


async def tick(hass, summary: str, done: bool = True) -> None:
    await hass.services.async_call(
        "todo",
        "update_item",
        {"entity_id": TODO, "item": summary, "status": "completed" if done else "needs_action"},
        blocking=True,
    )
    await hass.async_block_till_done(wait_background_tasks=True)


def lists_of(calls) -> list:
    return [c for c in calls if c.data["data"]["tag"] == "shabbat_clock_list"]


async def test_a_starter_list_is_created_once(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(26, 12), phones)
    assert len(summaries(c)) == 5
    assert "Take out the trash" in summaries(c)
    assert hass.states.get(TODO).state == "5"  # five items still to do


async def test_starter_list_follows_the_language_of_home_assistant(
    hass, jewish_calendar, freezer
) -> None:
    hass.config.language = "he"
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(26, 12), phones)
    assert "להוציא את האשפה" in summaries(c)


async def test_the_list_is_sent_at_the_decision_point_not_before(
    hass, jewish_calendar, freezer
) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await tap(hass, c, "HOME", "gil")
    phones.clear()
    await move(hass, freezer, c, at(30, 15, 59))
    assert lists_of(phones.everything) == []

    await move(hass, freezer, c, at(30, 16, 5))
    assert c.phase is Phase.CHECKLIST
    assert len(lists_of(phones.gil)) == 1
    assert len(lists_of(phones.chen)) == 1
    call = lists_of(phones.gil)[0]
    assert call.data["title"] == "Shabbat prep"
    assert call.data["message"].startswith("Remaining: 5")
    assert "• Take out the trash" in call.data["message"]
    assert call.data["data"]["clickAction"] == f"/todo?entity_id={TODO}"

    # it is not sent a second time by later evaluations
    await move(hass, freezer, c, at(30, 16, 15))
    assert len(lists_of(phones.gil)) == 1


async def test_ticking_an_item_refreshes_everyones_notification(
    hass, jewish_calendar, freezer
) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await tap(hass, c, "HOME", "gil")
    await move(hass, freezer, c, at(30, 16, 5))
    phones.clear()

    await tick(hass, "Take out the trash")
    for calls in (phones.gil, phones.chen):
        refreshed = lists_of(calls)
        assert len(refreshed) == 1
        assert refreshed[0].data["message"].startswith("Remaining: 4")
        assert "Take out the trash" not in refreshed[0].data["message"]
        assert refreshed[0].data["data"]["tag"] == "shabbat_clock_list"  # replaces, not stacks

    phones.clear()
    for item in summaries(c):
        if item != "Take out the trash":
            await tick(hass, item)
    assert lists_of(phones.gil)[-1].data["message"] == "All set ✔"


async def test_changes_outside_the_checklist_phase_send_nothing(
    hass, jewish_calendar, freezer
) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    phones.clear()
    await tick(hass, "Take out the trash")  # Friday afternoon, before the checklist phase
    assert lists_of(phones.everything) == []
    assert statuses(c).count("completed") == 1

    # ticking things early does not wipe them when the list is sent
    await tap(hass, c, "HOME", "gil")
    await move(hass, freezer, c, at(30, 16, 5))
    assert statuses(c).count("completed") == 1
    assert lists_of(phones.gil)[-1].data["message"].startswith("Remaining: 4")


async def test_add_remove_and_move_items(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(26, 12), phones)
    await hass.services.async_call(
        "todo", "add_item", {"entity_id": TODO, "item": "Cover the challah"}, blocking=True
    )
    assert summaries(c)[-1] == "Cover the challah"
    await hass.services.async_call(
        "todo", "remove_item", {"entity_id": TODO, "item": "Take out the trash"}, blocking=True
    )
    assert "Take out the trash" not in summaries(c)

    last = c.store.data["checklist"]["items"][-1]["uid"]
    entity = hass.data[TODO_DATA].get_entity(TODO)
    await entity.async_move_todo_item(last, None)
    assert summaries(c)[0] == "Cover the challah"


# ----------------------------------------------------------------------- reset
async def finish_shabbat(hass, freezer, c) -> None:
    await move(
        hass,
        freezer,
        c,
        at(31, 17, 29),
        binary_sensor__jewish_calendar_test_issur_melacha_in_effect="off",
    )


async def test_list_resets_when_shabbat_ends_and_nobody_is_notified(
    hass, jewish_calendar, freezer
) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await tap(hass, c, "HOME", "gil")
    await move(hass, freezer, c, at(30, 16, 5))
    await tick(hass, "Take out the trash")
    await tick(hass, "Close the windows and doors")
    await move(hass, freezer, c, at(30, 16, 36))
    assert c.phase is Phase.ACTIVE
    assert statuses(c).count("completed") == 2
    phones.clear()

    await finish_shabbat(hass, freezer, c)
    assert c.cycle is None
    assert set(statuses(c)) == {"needs_action"}  # ready for next week
    assert summaries(c)[0] == "Check that the oven and stove are off"  # texts are kept
    # the reset is silent: the only message is the exit summary
    assert {c.data["data"]["tag"] for c in phones.everything} <= {"shabbat_clock_summary"}
    reset = [e for e in c.store.data["log"] if e["event"] == "checklist_reset"][-1]
    assert sorted(reset["completed"]) == ["Close the windows and doors", "Take out the trash"]
    assert hass.states.get(TODO).state == "5"


async def test_list_resets_even_when_the_household_was_away(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await tick(hass, "Take out the trash")
    await tap(hass, c, "AWAY", "gil")
    await move(hass, freezer, c, at(30, 17))
    assert c.cycle.plan is Plan.AWAY
    await finish_shabbat(hass, freezer, c)
    assert set(statuses(c)) == {"needs_action"}


async def test_reset_can_be_turned_off(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(
        hass, jewish_calendar, freezer, at(30, 14), phones, reset_checklist_on_exit=False
    )
    await tick(hass, "Take out the trash")
    await move(hass, freezer, c, at(30, 17))
    await finish_shabbat(hass, freezer, c)
    assert statuses(c).count("completed") == 1


async def test_reset_after_a_restart_in_the_middle_of_shabbat(
    hass, jewish_calendar, freezer
) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await tick(hass, "Take out the trash")
    await move(hass, freezer, c, at(30, 17))
    entry = c.entry
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    restored = entry.runtime_data
    assert statuses(restored).count("completed") == 1  # kept through the restart
    await finish_shabbat(hass, freezer, restored)
    assert set(statuses(restored)) == {"needs_action"}


# ----------------------------------------------------------------------- services
async def test_services(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await hass.services.async_call("shabbat_clock", "set_plan", {"plan": "away"}, blocking=True)
    assert c.cycle.plan is Plan.AWAY

    phones.clear()
    await hass.services.async_call("shabbat_clock", "send_question_now", {}, blocking=True)
    assert len(phones.gil) == 1

    phones.clear()
    await hass.services.async_call("shabbat_clock", "send_checklist_now", {}, blocking=True)
    assert lists_of(phones.gil)[0].data["message"].startswith("Remaining: 5")

    await tick(hass, "Take out the trash")
    await hass.services.async_call("shabbat_clock", "reset_checklist", {}, blocking=True)
    assert set(statuses(c)) == {"needs_action"}


async def test_services_are_removed_with_the_integration(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(26, 12), phones)
    assert hass.services.has_service("shabbat_clock", "set_plan")
    await hass.config_entries.async_unload(c.entry.entry_id)
    await hass.async_block_till_done()
    assert not hass.services.has_service("shabbat_clock", "set_plan")
