"""The alert about what did not take at entry (setting ``entry_failure_alert``)."""

from __future__ import annotations

import pytest

from .conftest import at_helper
from .test_coordinator_extras import setup


async def _run(hass, jewish_calendar, freezer, mode):
    _, c = await setup(hass, jewish_calendar, freezer, at_helper(30, 17), entry_failure_alert=mode)
    hass.states.async_set("light.stuck", "off", {"friendly_name": "Stuck lamp"})
    hass.states.async_set("media_player.tv", "unavailable", {"friendly_name": "Bedroom TV"})
    sent: list[tuple[str, str]] = []

    async def record(kind, name, detail):
        sent.append((kind, name))
        return 1

    c.notifier.send_device_alert = record
    before = len(c.cycle.failures)
    c.cycle.failures.extend(["light.stuck", "media_player.tv"])
    await c._alert_entry_failures(c.cycle, before)
    return sent


@pytest.mark.parametrize(
    ("mode", "expected"),
    [
        ("all", [("entry_failed", "Stuck lamp"), ("entry_unavailable", "Bedroom TV")]),
        ("failed", [("entry_failed", "Stuck lamp")]),
        ("off", []),
    ],
)
async def test_entry_failure_alert_modes(hass, jewish_calendar, freezer, mode, expected) -> None:
    assert await _run(hass, jewish_calendar, freezer, mode) == expected


async def test_entry_failure_alert_defaults_to_all(hass, jewish_calendar, freezer) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at_helper(30, 17))
    assert c.store.settings["entry_failure_alert"] == "all"


async def test_failed_entities_sensor_counts_this_cycles_failures(
    hass, jewish_calendar, freezer
) -> None:
    _, c = await setup(hass, jewish_calendar, freezer, at_helper(30, 17))
    state = hass.states.get("sensor.shabbat_clock_failed_devices_this_shabbat")
    assert state is not None and state.state == "0"
    hass.states.async_set("light.stuck", "off", {"friendly_name": "Stuck lamp"})
    c.cycle.failures.extend(["light.stuck", "light.stuck"])
    c._publish()
    await hass.async_block_till_done()
    state = hass.states.get("sensor.shabbat_clock_failed_devices_this_shabbat")
    assert state.state == "1"
    assert state.attributes["names"] == ["Stuck lamp"]
