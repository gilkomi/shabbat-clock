"""Follow-up between schedule changes: a command that only half took is finished later."""

from __future__ import annotations

from custom_components.shabbat_clock.cycle import Phase
from custom_components.shabbat_clock.dial import changed_between_minutes, ranges_to_pins
from custom_components.shabbat_clock.retry import MAX_RETRIES, Retry, delay_after

from .conftest import at_helper as at
from .test_circuit_engine import House, main_zone, move, start_home
from .test_device_engine import reach_entry, start


# ----------------------------------------------------------------------- the dial
def test_a_boundary_is_seen_even_when_the_looks_are_a_few_seconds_apart() -> None:
    pins = ranges_to_pins([{"from": "17:00", "to": "01:00"}])
    # 16:59:20 -> 17:00:00 is only 40 seconds, but the 17:00 pin lies in between
    assert changed_between_minutes(pins, 16 * 60 + 59, 17 * 60, 40 / 60)
    assert not changed_between_minutes(pins, 17 * 60, 17 * 60 + 1, 1)
    assert not changed_between_minutes(pins, 18 * 60, 18 * 60 + 5, 5)
    assert changed_between_minutes(pins, 0 * 60 + 59, 60 + 1, 2)  # 01:00 off
    assert changed_between_minutes(pins, 10 * 60, 10 * 60, 24 * 60)  # a whole lap


def test_retry_record_round_trips_and_backs_off() -> None:
    now = at(30, 17)
    text = Retry.first(now, "light.a,light.b", 2).encode()
    retry = Retry.decode(text)
    assert retry == Retry(2, now + delay_after(2), "light.a,light.b")
    assert Retry.decode("garbage") is None
    assert delay_after(0) < delay_after(3) <= delay_after(99)


# ----------------------------------------------------------------------- zones
async def test_a_schedule_change_is_applied_when_the_looks_fall_between_pins(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    zone = (
        {"name": "Evening", "on_ranges": [{"from": "17:00", "to": "23:00"}]},
        [house.kitchen.id],
    )
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[zone])
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "kitchen") == "off"
    await move(hass, freezer, c, at(30, 16, 59).replace(second=20))
    await move(hass, freezer, c, at(30, 17, 0))  # the exact-boundary wake-up
    assert house.state(hass, "kitchen") == "on"


async def test_a_light_that_missed_the_command_is_tried_again_later(hass, jewish_calendar, freezer):
    house = House(hass)
    deaf = {"light.small"}

    async def turn(call) -> None:
        for entity in call.data["entity_id"]:
            if entity in deaf:
                continue
            hass.states.async_set(entity, "on" if call.service == "turn_on" else "off")

    hass.services.async_remove("homeassistant", "turn_on")
    hass.services.async_remove("homeassistant", "turn_off")
    hass.services.async_register("homeassistant", "turn_on", turn)
    hass.services.async_register("homeassistant", "turn_off", turn)

    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "big") == "on"
    assert house.state(hass, "small") == "off"
    assert "light.small" in c.cycle.failures
    assert c.cycle.sent.get("retry:zone:main")

    deaf.clear()  # the light comes back to its senses
    await move(hass, freezer, c, at(30, 16, 37))
    await move(hass, freezer, c, at(30, 16, 38))
    assert house.state(hass, "small") == "on"
    assert "light.small" not in c.cycle.failures
    assert not c.cycle.sent.get("retry:zone:main")
    assert any(e["event"] == "retry_recovered" for e in c.store.data["log"])


async def test_a_light_that_was_confirmed_and_then_changed_by_hand_is_left_alone(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    hass.states.async_set("light.big", "off")
    house.calls.clear()
    for minute in range(36, 50):
        await move(hass, freezer, c, at(30, 16, minute))
    assert house.state(hass, "big") == "off"
    assert house.calls == []


async def test_a_light_that_stays_unavailable_is_not_hammered_and_the_cycle_goes_on(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    hass.states.async_set("light.small", "unavailable")

    async def only_working_lights(call) -> None:
        for entity in call.data["entity_id"]:
            if entity != "light.small":
                hass.states.async_set(entity, "on" if call.service == "turn_on" else "off")

    hass.services.async_remove("homeassistant", "turn_on")
    hass.services.async_remove("homeassistant", "turn_off")
    hass.services.async_register("homeassistant", "turn_on", only_working_lights)
    hass.services.async_register("homeassistant", "turn_off", only_working_lights)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    assert "light.small" in c.cycle.failures
    house.calls.clear()
    for minute in range(36, 50):
        await move(hass, freezer, c, at(30, 16, minute))
    assert house.calls == []  # nothing to operate: no service calls at all
    assert c.cycle.sent.get("retry:zone:main")  # but still remembered
    assert c.phase is Phase.ACTIVE


async def test_giving_up_is_logged_after_many_tries(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    c.cycle.sent["retry:zone:main"] = Retry(MAX_RETRIES, at(30, 16, 0), "light.small").encode()
    hass.states.async_set("light.small", "off")
    await move(hass, freezer, c, at(30, 16, 37))
    assert any(e["event"] == "retry_gave_up" for e in c.store.data["log"])
    assert not c.cycle.sent.get("retry:zone:main")


# ----------------------------------------------------------------------- devices
async def test_a_device_that_ignored_its_command_is_tried_again(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "plug", "on")
    g.broken.add("switch.plug")
    c.devices.create_device({"name": "Plug", "entity": plug})
    await reach_entry(hass, freezer, c)
    assert c.cycle.failures == ["switch.plug"]
    assert c.cycle.sent.get("retry:device:plug")

    g.broken.clear()
    await move(hass, freezer, c, at(30, 16, 37))
    await move(hass, freezer, c, at(30, 16, 38))
    assert hass.states.get("switch.plug").state == "off"
    assert c.cycle.failures == []
    assert not c.cycle.sent.get("retry:device:plug")
