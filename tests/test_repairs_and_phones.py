"""Repairs issues and notify-service resolution."""

from __future__ import annotations

from datetime import timedelta

from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import issue_registry as ir
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.shabbat_clock.const import DOMAIN
from custom_components.shabbat_clock.phones import discover_phones, resolve_notify_service

from .conftest import at_helper, make_entry, phone, set_calendar


async def _noop(call) -> None:
    return None


def issue_ids(hass) -> set[str]:
    return {issue_id for (domain, issue_id) in ir.async_get(hass).issues if domain == DOMAIN}


async def _start(hass, freezer, entry):
    freezer.move_to(at_helper(26, 12))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry.runtime_data


async def test_missing_calendar_entities_raise_an_issue(hass, freezer) -> None:
    await _start(hass, freezer, make_entry())
    assert "calendar_entities_missing" in issue_ids(hass)


async def test_no_issue_when_everything_is_fine(hass, jewish_calendar, freezer) -> None:
    set_calendar(hass, jewish_calendar)
    await _start(hass, freezer, make_entry())
    assert issue_ids(hass) == set()


async def test_long_calendar_outage_raises_then_clears(hass, jewish_calendar, freezer) -> None:
    set_calendar(hass, jewish_calendar)
    c = await _start(hass, freezer, make_entry())

    hass.states.async_set(jewish_calendar["upcoming_havdalah"], "unavailable")
    await c.async_refresh()
    assert "calendar_unavailable" not in issue_ids(hass)  # a blink is not an outage

    freezer.tick(timedelta(minutes=31))
    await c.async_refresh()
    assert "calendar_unavailable" in issue_ids(hass)

    set_calendar(hass, jewish_calendar)
    await c.async_refresh()
    assert "calendar_unavailable" not in issue_ids(hass)


async def test_missing_notify_service_raises_an_issue_per_phone(
    hass, jewish_calendar, freezer
) -> None:
    set_calendar(hass, jewish_calendar)
    hass.services.async_register("notify", "mobile_app_gil", _noop)
    entry = make_entry(
        phones=[phone("gil", "device_tracker.gil"), phone("chen", "device_tracker.chen")]
    )
    c = await _start(hass, freezer, entry)
    assert issue_ids(hass) == {"phone_missing_chen"}

    hass.services.async_register("notify", "mobile_app_chen", _noop)
    await c.async_refresh()
    assert issue_ids(hass) == set()


async def test_phone_that_does_not_want_notifications_is_not_checked(
    hass, jewish_calendar, freezer
) -> None:
    set_calendar(hass, jewish_calendar)
    entry = make_entry(phones=[phone("kid", "device_tracker.kid", receive_notifications=False)])
    await _start(hass, freezer, entry)
    assert issue_ids(hass) == set()


async def test_renamed_device_is_resolved_through_the_device_id(hass) -> None:
    mobile = MockConfigEntry(domain="mobile_app", title="Gil", data={"device_name": "Gil New Name"})
    mobile.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=mobile.entry_id, identifiers={("mobile_app", "abc")}
    )
    hass.services.async_register("notify", "mobile_app_gil_new_name", _noop)

    record = phone("gil", "device_tracker.gil", device_id=device.id)
    record["notify"] = "notify.mobile_app_gil_old_name"  # stale
    assert resolve_notify_service(hass, record) == "notify.mobile_app_gil_new_name"
    assert record["notify"] == "notify.mobile_app_gil_new_name"  # record repaired


async def test_unresolvable_phone_returns_none(hass) -> None:
    assert resolve_notify_service(hass, phone("gil", "device_tracker.gil")) is None


async def test_discover_phones_derives_names_like_the_companion_app(hass) -> None:
    MockConfigEntry(
        domain="mobile_app", title="x", data={"device_name": "Chen S23", "os_name": "Android"}
    ).add_to_hass(hass)
    found = discover_phones(hass)
    assert found[0]["notify"] == "notify.mobile_app_chen_s23"
    assert found[0]["os"] == "Android"
