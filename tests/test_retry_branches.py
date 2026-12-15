"""Characterization tests for the retry branches of the zone and device engines.

They pin down what the code does today, branch by branch, so that the two engines can be
reshaped in small steps without anything changing unnoticed (engine-merge step 1).
"""

from __future__ import annotations

import json

from custom_components.shabbat_clock.retry import MAX_RETRIES, Retry

from .conftest import at_helper as at
from .test_circuit_engine import House, main_zone, move, start_home
from .test_device_engine import reach_entry, start

PAST = at(30, 16, 0)


def _events(c, name: str) -> list[dict]:
    return [e for e in c.store.data["log"] if e["event"] == name]


def _deaf_lights(hass, deaf: set[str]) -> None:
    """Replace the light services with ones that ignore the lights in ``deaf``."""

    async def turn(call) -> None:
        for entity in call.data["entity_id"]:
            if entity not in deaf:
                hass.states.async_set(entity, "on" if call.service == "turn_on" else "off")

    for service in ("turn_on", "turn_off"):
        hass.services.async_remove("homeassistant", service)
        hass.services.async_register("homeassistant", service, turn)


# ----------------------------------------------------------------------- zones
async def _zone_ready(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    return house, c


async def test_zone_retry_record_that_cannot_be_read_is_dropped(hass, jewish_calendar, freezer):
    house, c = await _zone_ready(hass, jewish_calendar, freezer)
    c.cycle.sent["retry:zone:main"] = "garbage"
    house.calls.clear()
    await move(hass, freezer, c, at(30, 16, 37))
    assert "retry:zone:main" not in c.cycle.sent
    assert house.calls == []


async def test_zone_retry_is_dropped_when_the_zone_was_disabled(hass, jewish_calendar, freezer):
    house, c = await _zone_ready(hass, jewish_calendar, freezer)
    c.cycle.sent["retry:zone:main"] = Retry(0, PAST, "light.small").encode()
    c.engine.update_zone("main", {"enabled": False})
    house.calls.clear()
    await move(hass, freezer, c, at(30, 16, 37))
    assert "retry:zone:main" not in c.cycle.sent
    assert house.calls == []


async def test_zone_retry_finds_the_lights_already_fine_and_forgets_the_failure(
    hass, jewish_calendar, freezer
):
    house, c = await _zone_ready(hass, jewish_calendar, freezer)
    assert c.cycle.sent["zone:main"] == "on"
    hass.states.async_set("light.small", "on")
    c.cycle.failures.append("light.small")
    c.cycle.sent["retry:zone:main"] = Retry(3, PAST, "light.small").encode()
    house.calls.clear()
    await move(hass, freezer, c, at(30, 16, 37))
    assert "retry:zone:main" not in c.cycle.sent
    assert "light.small" not in c.cycle.failures
    assert house.calls == []  # nothing is sent to a light that is already right
    assert _events(c, "retry_recovered") == []  # "already fine" is not logged as a recovery


async def test_zone_retry_in_dry_run_sends_nothing_and_drops_the_record(
    hass, jewish_calendar, freezer
):
    house, c = await _zone_ready(hass, jewish_calendar, freezer)
    hass.states.async_set("light.small", "off")
    c.cycle.sent["retry:zone:main"] = Retry(0, PAST, "light.small").encode()
    await c.async_update_settings({"dry_run": True})
    house.calls.clear()
    await move(hass, freezer, c, at(30, 16, 37))
    assert "retry:zone:main" not in c.cycle.sent
    assert house.calls == []


async def test_zone_retry_that_half_worked_keeps_only_what_is_still_wrong(
    hass, jewish_calendar, freezer, monkeypatch
):
    # the time is frozen in tests, so the pause between two retried lights must not really wait
    monkeypatch.setattr("custom_components.shabbat_clock.actuator.STAGGER_SECONDS", 0)
    house = House(hass)
    deaf = {"light.big", "light.small"}
    _deaf_lights(hass, deaf)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    assert {"light.big", "light.small"} <= set(c.cycle.failures)

    deaf.discard("light.big")  # one of the two comes back
    await move(hass, freezer, c, at(30, 16, 37))
    await move(hass, freezer, c, at(30, 16, 38))
    assert house.state(hass, "big") == "on"
    assert "light.big" not in c.cycle.failures
    assert "light.small" in c.cycle.failures
    record = Retry.decode(c.cycle.sent["retry:zone:main"])
    assert record is not None and record.tries >= 1
    assert record.payload.split(",") == ["light.small"]
    assert _events(c, "retry_recovered")


# ----------------------------------------------------------------------- devices
async def _device_ready(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "plug", "on")
    c.devices.create_device({"name": "Plug", "entity": plug})
    await reach_entry(hass, freezer, c)
    assert hass.states.get("switch.plug").state == "off"
    g.calls.clear()
    return c, g


def _payload() -> str:
    return json.dumps({"kind": "set", "settings": {"on": False}, "window": None})


async def test_device_retry_for_a_device_that_no_longer_exists_is_dropped(
    hass, jewish_calendar, freezer
):
    c, g = await _device_ready(hass, jewish_calendar, freezer)
    c.cycle.sent["retry:device:ghost"] = Retry(0, PAST, _payload()).encode()
    await move(hass, freezer, c, at(30, 16, 37))
    assert "retry:device:ghost" not in c.cycle.sent
    assert g.calls == []


async def test_device_retry_is_dropped_when_the_device_was_disabled(hass, jewish_calendar, freezer):
    c, g = await _device_ready(hass, jewish_calendar, freezer)
    c.cycle.sent["retry:device:plug"] = Retry(0, PAST, _payload()).encode()
    c.devices.update_device("plug", {"enabled": False})
    await move(hass, freezer, c, at(30, 16, 37))
    assert "retry:device:plug" not in c.cycle.sent
    assert g.calls == []


async def test_device_retry_gives_up_after_the_last_try_and_says_so(hass, jewish_calendar, freezer):
    c, g = await _device_ready(hass, jewish_calendar, freezer)
    c.cycle.sent["retry:device:plug"] = Retry(MAX_RETRIES, PAST, _payload()).encode()
    await move(hass, freezer, c, at(30, 16, 37))
    assert "retry:device:plug" not in c.cycle.sent
    assert _events(c, "retry_gave_up")
    assert g.calls == []


async def test_device_retry_waits_while_the_device_is_unavailable_without_using_a_try(
    hass, jewish_calendar, freezer
):
    c, g = await _device_ready(hass, jewish_calendar, freezer)
    hass.states.async_set("switch.plug", "unavailable")
    c.cycle.sent["retry:device:plug"] = Retry(2, PAST, _payload()).encode()
    await move(hass, freezer, c, at(30, 16, 37))
    record = Retry.decode(c.cycle.sent["retry:device:plug"])
    assert record is not None and record.tries == 2
    assert record.due > at(30, 16, 37)
    assert g.calls == []


async def test_device_retry_with_an_unreadable_payload_is_dropped_without_a_crash(
    hass, jewish_calendar, freezer
):
    c, g = await _device_ready(hass, jewish_calendar, freezer)
    c.cycle.sent["retry:device:plug"] = Retry(0, PAST, "not json").encode()
    await move(hass, freezer, c, at(30, 16, 37))
    assert "retry:device:plug" not in c.cycle.sent
    assert g.calls == []
    assert c.phase.value == "active"
