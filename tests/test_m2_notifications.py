"""M2: the question, its answers, reminders, consistency checks and quiet mode."""

from __future__ import annotations

from datetime import datetime

from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.shabbat_clock.cycle import Phase, Plan, PlanSource

from .conftest import at_helper as at
from .conftest import make_entry, phone, set_calendar


def action(kind: str, who: str, cycle: str = "2026-10-30") -> dict[str, str]:
    return {"action": f"SHABBAT_CLOCK|{kind}|{cycle}|{who}"}


class Phones:
    """Two phones whose notify services record what they are sent."""

    def __init__(self, hass, **per_phone) -> None:
        self.gil = async_mock_service(hass, "notify", "mobile_app_gil")
        self.chen = async_mock_service(hass, "notify", "mobile_app_chen")
        self.records = [
            phone("gil", "device_tracker.gil", **per_phone.get("gil", {})),
            phone("chen", "device_tracker.chen", **per_phone.get("chen", {})),
        ]

    def clear(self) -> None:
        self.gil.clear()
        self.chen.clear()

    @property
    def everything(self) -> list:
        return self.gil + self.chen


async def start(hass, jewish_calendar, freezer, when: datetime, phones: Phones, **settings):
    freezer.move_to(when)
    set_calendar(hass, jewish_calendar)
    entry = make_entry(phones.records, **settings)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry.runtime_data


async def move(hass, freezer, c, when: datetime, **states) -> None:
    freezer.move_to(when)
    for entity_id, state in states.items():
        hass.states.async_set(entity_id.replace("__", "."), state)
    await c.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)


async def tap(hass, c, kind: str, who: str, cycle: str = "2026-10-30") -> None:
    hass.bus.async_fire("mobile_app_notification_action", action(kind, who, cycle))
    await hass.async_block_till_done(wait_background_tasks=True)


def actions_of(call) -> list[str]:
    return [a["action"] for a in call.data["data"].get("actions", [])]


# ----------------------------------------------------------------------- the question
async def test_question_goes_to_every_phone_once(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    assert len(phones.gil) == 1
    assert len(phones.chen) == 1

    call = phones.gil[0]
    assert call.data["title"] == "Shabbat is coming"
    assert "16:35" in call.data["message"] and "17:29" in call.data["message"]
    # each phone gets its own answer ids, so the answerer is known exactly
    assert actions_of(phones.gil[0]) == [
        "SHABBAT_CLOCK|HOME|2026-10-30|gil",
        "SHABBAT_CLOCK|AWAY|2026-10-30|gil",
    ]
    assert actions_of(phones.chen[0]) == [
        "SHABBAT_CLOCK|HOME|2026-10-30|chen",
        "SHABBAT_CLOCK|AWAY|2026-10-30|chen",
    ]
    data = call.data["data"]
    assert data["tag"] == "shabbat_clock_plan"
    assert data["priority"] == "high"
    assert data["ttl"] == 0

    # evaluating again does not ask again
    await move(hass, freezer, c, at(30, 14, 10))
    assert len(phones.gil) == 1


async def test_ios_gets_ios_fields_not_android_ones(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass, gil={"os": "iOS"})
    await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    data = phones.gil[0].data["data"]
    assert data["push"] == {"interruption-level": "time-sensitive"}
    assert "ttl" not in data and "priority" not in data
    assert phones.chen[0].data["data"]["priority"] == "high"  # Android / unknown


async def test_phone_that_does_not_receive_notifications_is_skipped(
    hass, jewish_calendar, freezer
) -> None:
    phones = Phones(hass, chen={"receive_notifications": False})
    await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    assert len(phones.gil) == 1
    assert phones.chen == []


async def test_a_failing_phone_does_not_stop_the_others(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)

    async def boom(call) -> None:
        raise RuntimeError("push service down")

    hass.services.async_remove("notify", "mobile_app_gil")
    hass.services.async_register("notify", "mobile_app_gil", boom)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    assert len(phones.chen) == 1
    assert any(e["event"] == "notify_failed" for e in c.store.data["log"])


async def test_hebrew_phone_gets_hebrew_text(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass, gil={"language": "he"})
    await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    assert phones.gil[0].data["title"] == "שבת מתקרבת"
    assert phones.chen[0].data["title"] == "Shabbat is coming"  # "auto" = Home Assistant's


# ----------------------------------------------------------------------- answers
async def test_first_answer_wins_and_everyone_is_told(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    phones.clear()

    await tap(hass, c, "AWAY", "gil")
    assert c.cycle.plan is Plan.AWAY
    assert c.cycle.plan_source is PlanSource.ANSWER
    assert c.cycle.answered_by == "Gil"
    # both phones get the same replaced notification, without buttons
    for calls in (phones.gil, phones.chen):
        assert len(calls) == 1
        assert "Gil answered: Away" in calls[0].data["message"]
        assert calls[0].data["data"]["tag"] == "shabbat_clock_plan"
        assert "actions" not in calls[0].data["data"]
    phones.clear()

    # the second person answers later: ignored, and told who already answered
    await tap(hass, c, "HOME", "chen")
    assert c.cycle.plan is Plan.AWAY
    assert phones.gil == []
    assert len(phones.chen) == 1
    assert "Gil already answered: Away" in phones.chen[0].data["message"]


async def test_tapping_an_old_notification_is_stale(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    phones.clear()
    await tap(hass, c, "AWAY", "gil", cycle="2026-10-23")
    assert c.cycle.plan is Plan.UNKNOWN  # last week's button changed nothing
    assert len(phones.gil) == 1
    assert phones.gil[0].data["message"] == "This question is no longer relevant."
    assert phones.chen == []


async def test_answer_after_shabbat_started_is_stale(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await move(hass, freezer, c, at(30, 17))
    assert c.phase is Phase.ACTIVE
    phones.clear()
    await tap(hass, c, "AWAY", "gil")
    assert c.cycle.plan is Plan.HOME
    assert phones.gil[0].data["message"] == "This question is no longer relevant."


async def test_reminder_is_sent_once_halfway(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 13, 35), phones)
    assert len(phones.gil) == 1  # the question
    # half way between 13:35 and the decision point 16:05 is 14:50
    await move(hass, freezer, c, at(30, 14, 40))
    assert len(phones.gil) == 1
    await move(hass, freezer, c, at(30, 14, 50))
    assert len(phones.gil) == 2
    assert phones.gil[1].data["message"].startswith("Reminder")
    await move(hass, freezer, c, at(30, 15, 30))
    assert len(phones.gil) == 2


async def test_no_reminder_once_answered(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 13, 35), phones)
    await tap(hass, c, "HOME", "gil")
    phones.clear()
    await move(hass, freezer, c, at(30, 14, 55))
    assert phones.everything == []


# ----------------------------------------------------------------------- automatic decision
async def test_automatic_decision_is_announced_and_can_be_corrected(
    hass, jewish_calendar, freezer
) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    phones.clear()
    await move(hass, freezer, c, at(30, 16, 5))  # nobody answered
    assert c.cycle.plan is Plan.HOME
    assert c.cycle.plan_source is PlanSource.AUTO_PRESENCE
    notices = [c for c in phones.gil if "Decided automatically" in c.data["message"]]
    assert len(notices) == 1
    assert "Home" in notices[0].data["message"]
    assert len(actions_of(notices[0])) == 2  # correction buttons

    await tap(hass, c, "AWAY", "chen")  # a correction is a real answer
    assert c.cycle.plan is Plan.AWAY
    assert c.cycle.plan_source is PlanSource.ANSWER
    assert c.cycle.answered_by == "Chen"


async def test_nothing_is_sent_while_shabbat_is_in_effect(hass, jewish_calendar, freezer) -> None:
    """Quiet mode: a decision taken at the moment Shabbat starts does not buzz the phones."""
    phones = Phones(hass)
    # Home Assistant first sees this Shabbat when it has already started.
    c = await start(hass, jewish_calendar, freezer, at(30, 17), phones)
    assert c.phase is Phase.ACTIVE
    assert phones.everything == []


async def test_quiet_mode_can_be_turned_off(hass, jewish_calendar, freezer) -> None:
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 17), phones, quiet_during_shabbat=False)
    assert c.phase is Phase.ACTIVE
    assert len(phones.gil) >= 1  # the automatic decision is announced


# ----------------------------------------------------------------------- consistency (7.6)
async def test_away_answer_but_a_phone_is_home_asks_to_switch(
    hass, jewish_calendar, freezer
) -> None:
    hass.states.async_set("device_tracker.gil", "home")
    hass.states.async_set("device_tracker.chen", "home")
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await tap(hass, c, "AWAY", "gil")
    phones.clear()

    await move(hass, freezer, c, at(30, 16, 5))  # the decision point
    assert c.cycle.consistency_asked_at is not None
    assert c.cycle.plan is Plan.AWAY  # an explicit answer is not overridden yet
    assert "marked away" in phones.gil[0].data["message"]
    assert actions_of(phones.gil[0]) == [
        "SHABBAT_CLOCK|SWITCHHOME|2026-10-30|gil",
        "SHABBAT_CLOCK|KEEPAWAY|2026-10-30|gil",
    ]

    await tap(hass, c, "SWITCHHOME", "chen")
    assert c.cycle.plan is Plan.HOME
    assert c.cycle.consistency_resolved


async def test_no_reply_to_the_consistency_question_resolves_to_home_at_entry(
    hass, jewish_calendar, freezer
) -> None:
    hass.states.async_set("device_tracker.gil", "home")
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await tap(hass, c, "AWAY", "gil")
    await move(hass, freezer, c, at(30, 16, 5))
    await move(hass, freezer, c, at(30, 16, 36))
    assert c.cycle.plan is Plan.HOME  # the safe direction
    assert c.phase is Phase.ACTIVE


async def test_keeping_away_is_respected(hass, jewish_calendar, freezer) -> None:
    hass.states.async_set("device_tracker.gil", "home")
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await tap(hass, c, "AWAY", "gil")
    await move(hass, freezer, c, at(30, 16, 5))
    await tap(hass, c, "KEEPAWAY", "gil")
    await move(hass, freezer, c, at(30, 16, 36))
    assert c.cycle.plan is Plan.AWAY
    assert c.phase is Phase.WAITING_EXIT


async def test_automatic_away_with_someone_home_switches_immediately(
    hass, jewish_calendar, freezer
) -> None:
    freezer.move_to(at(30, 8))
    hass.states.async_set("device_tracker.gil", "not_home")
    hass.states.async_set("device_tracker.chen", "not_home")
    phones = Phones(hass)
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await move(hass, freezer, c, at(30, 16, 5))
    assert c.cycle.plan is Plan.AWAY  # everyone really is away
    phones.clear()

    # a phone comes home before Shabbat: the automatic decision flips, with a notice
    await move(hass, freezer, c, at(30, 16, 20), device_tracker__gil="home")
    assert c.cycle.plan is Plan.HOME
    assert c.cycle.plan_source is PlanSource.AUTO_PRESENCE
    assert any("home" in call.data["message"] for call in phones.gil)
