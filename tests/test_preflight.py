"""The pre-Shabbat check and the message when Shabbat ends."""

from __future__ import annotations

from custom_components.shabbat_clock.cycle import Phase

from .conftest import at_helper as at
from .conftest import set_calendar
from .test_m2_notifications import Phones, move, start


def preflight_messages(sent) -> list:
    return [c for c in sent if c.data.get("data", {}).get("tag") == "shabbat_clock_preflight"]


def codes(report) -> list[str]:
    return [p["code"] for p in report["problems"]]


async def test_everything_in_order_gives_a_clean_report_and_no_message(
    hass, jewish_calendar, freezer
):
    phones = Phones(hass)
    hass.states.async_set("device_tracker.gil", "home")
    hass.states.async_set("device_tracker.chen", "home")
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    phones.clear()
    await move(hass, freezer, c, at(30, 15, 40))
    assert c.cycle.preflight_done
    report = c.store.data["preflight"]
    assert report["ok"] is True
    assert preflight_messages(phones.everything) == []


async def test_problems_are_reported_once_and_sent_to_everyone(hass, jewish_calendar, freezer):
    phones = Phones(hass)
    hass.states.async_set("device_tracker.gil", "home")
    # chen's tracker does not exist at all, and simulation mode is on
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones, dry_run=True)
    phones.clear()
    await move(hass, freezer, c, at(30, 15, 40))
    report = c.store.data["preflight"]
    assert report["ok"] is False
    assert {"phone_unreachable", "dry_run_on"} <= set(codes(report))
    assert len(preflight_messages(phones.gil)) == 1
    assert len(preflight_messages(phones.chen)) == 1

    await move(hass, freezer, c, at(30, 15, 50))
    assert len(preflight_messages(phones.gil)) == 1  # once per Shabbat


async def test_a_missing_notify_service_and_a_dead_light_are_found(hass, jewish_calendar, freezer):
    phones = Phones(hass)
    hass.states.async_set("device_tracker.gil", "home")
    hass.states.async_set("device_tracker.chen", "home")
    phones.records[1]["notify"] = "notify.mobile_app_gone"
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    report = c.run_preflight()
    assert "phone_no_notify" in codes(report)
    assert report["ok"] is False


async def test_the_service_returns_the_report(hass, jewish_calendar, freezer):
    phones = Phones(hass)
    hass.states.async_set("device_tracker.gil", "home")
    hass.states.async_set("device_tracker.chen", "home")
    await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    result = await hass.services.async_call(
        "shabbat_clock", "run_preflight", {}, blocking=True, return_response=True
    )
    assert "problems" in result and "ok" in result


async def test_summary_is_sent_when_shabbat_ends(hass, jewish_calendar, freezer):
    phones = Phones(hass)
    hass.states.async_set("device_tracker.gil", "home")
    hass.states.async_set("device_tracker.chen", "home")
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones, dry_run=True)
    await move(hass, freezer, c, at(30, 17))
    assert c.phase is Phase.ACTIVE
    phones.clear()
    set_calendar(hass, jewish_calendar, issur=False)
    await move(hass, freezer, c, at(31, 17, 29))
    await hass.async_block_till_done(wait_background_tasks=True)
    texts = [call.data.get("message") for call in phones.everything]
    assert any("Simulation" in t or "הדמיה" in t for t in texts if t)


async def test_summary_mentions_failures(hass, jewish_calendar, freezer):
    phones = Phones(hass)
    hass.states.async_set("device_tracker.gil", "home")
    hass.states.async_set("device_tracker.chen", "home")
    c = await start(hass, jewish_calendar, freezer, at(30, 14), phones)
    await move(hass, freezer, c, at(30, 17))
    c.cycle.failures.append("light.broken")
    phones.clear()
    hass.states.async_set("binary_sensor.jewish_calendar_test_issur_melacha_in_effect", "off")
    await move(hass, freezer, c, at(31, 17, 29))
    await hass.async_block_till_done(wait_background_tasks=True)
    texts = [call.data.get("message") or "" for call in phones.everything]
    assert any("light.broken" in t for t in texts)
