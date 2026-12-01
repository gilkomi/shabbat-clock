"""Guards, actions before / after Shabbat, time limits and safety attempts."""

from __future__ import annotations

import pytest
from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.shabbat_clock.cycle import Plan
from custom_components.shabbat_clock.devices import DeviceError

from .conftest import at_helper as at
from .test_circuit_engine import move
from .test_device_engine import COOL_HOURS, ac_attrs, reach_entry, start


def alerts(sent) -> list[str]:
    return [c.data["message"] for c in sent if "shabbat_clock_device" in str(c.data.get("data"))]


# ----------------------------------------------------------------------- compressor guard
async def test_switching_on_is_held_back_until_the_off_period_is_over(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    freezer.move_to(at(30, 19, 58))
    ac = g.add("climate", "salon", "off", **ac_attrs())  # it went off two minutes before 20:00
    c.devices.create_device(
        {
            "name": "AC",
            "entity": ac,
            "windows": COOL_HOURS,
            "guard": {"min_off_minutes": 5},
        }
    )
    freezer.move_to(at(30, 14))
    await reach_entry(hass, freezer, c)
    freezer.move_to(at(30, 19, 58))
    hass.states.async_set("climate.salon", "off", ac_attrs())  # off since 19:58
    g.calls.clear()

    await move(hass, freezer, c, at(30, 20, 1))
    assert g.of("climate") == []  # held back: only 3 minutes off
    assert any(e["event"] == "guard_deferred" for e in c.store.data["log"])

    await move(hass, freezer, c, at(30, 20, 2))
    assert g.of("climate") == []
    await move(hass, freezer, c, at(30, 20, 3))
    assert g.of("climate", "set_temperature")[0]["temperature"] == 24  # five minutes after 19:58


async def test_a_change_between_two_on_settings_is_never_held_back(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    c.devices.create_device(
        {
            "name": "AC",
            "entity": ac,
            "windows": COOL_HOURS,
            "guard": {"min_off_minutes": 30, "min_on_minutes": 30},
        }
    )
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 21, 0))
    hass.states.async_set("climate.salon", "cool", ac_attrs(temperature=24))
    g.calls.clear()
    await move(hass, freezer, c, at(30, 23, 1))  # one minute after a state change, still allowed
    assert g.of("climate", "set_temperature")[0]["temperature"] == 26


# ----------------------------------------------------------------------- before entry
LEAD = {
    "target": {"entity": ""},
    "action": "turn_on",
    "lead_minutes": 20,
    "verify": {"entity": "", "state": "on", "timeout_seconds": 10},
}


def lead_for(switch_id: str, **extra) -> dict:
    return {
        **LEAD,
        "target": {"entity": switch_id},
        "verify": {**LEAD["verify"], "entity": switch_id},
        **extra,
    }


async def test_a_native_mode_is_switched_on_before_entry_and_not_again(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    native = g.add("switch", "oven_sabbath", "off")
    oven = g.add("switch", "oven", "off")
    c.devices.create_device(
        {
            "name": "Oven",
            "entity": oven,
            "mode": "always",
            "settings": {"on": False},
            "lead_actions": [lead_for(native)],
        }
    )
    await move(hass, freezer, c, at(30, 16, 5))
    assert g.of("switch") == []  # entry is ~16:30, the action is due from ~16:10
    await move(hass, freezer, c, at(30, 16, 15))
    assert g.of("switch", "turn_on") == [{"entity_id": "switch.oven_sabbath"}]
    assert hass.states.get("switch.oven_sabbath").state == "on"
    g.calls.clear()
    await move(hass, freezer, c, at(30, 16, 25))
    assert g.of("switch", "turn_on") == []  # done once
    await move(hass, freezer, c, at(30, 16, 35))
    assert g.of("switch", "turn_on") == []  # and never after Shabbat has started


async def test_a_failed_native_mode_alerts_at_once_and_is_retried(hass, jewish_calendar, freezer):
    notify = async_mock_service(hass, "notify", "mobile_app_gil")
    c, g = await start(hass, jewish_calendar, freezer)
    c.store.data["phones"] = [
        {
            "id": "gil",
            "name": "Gil",
            "device_id": None,
            "notify": "notify.mobile_app_gil",
            "device_tracker": "device_tracker.gil",
            "extra_presence_entities": [],
            "receive_notifications": True,
            "counts_for_presence": True,
            "language": "en",
            "channel": "mobile_app",
        }
    ]
    native = g.add("switch", "oven_sabbath", "off")
    g.broken.add("switch.oven_sabbath")
    oven = g.add("switch", "oven", "off")
    c.devices.create_device(
        {
            "name": "Oven",
            "entity": oven,
            "mode": "always",
            "settings": {"on": False},
            "lead_actions": [lead_for(native)],
        }
    )
    await move(hass, freezer, c, at(30, 16, 15))
    assert len(alerts(notify)) == 1
    assert "Oven" in alerts(notify)[0]
    await move(hass, freezer, c, at(30, 16, 20))
    assert len(alerts(notify)) == 1  # told once
    g.broken.clear()  # fixed in time
    await move(hass, freezer, c, at(30, 16, 25))
    assert hass.states.get("switch.oven_sabbath").state == "on"


async def test_lead_actions_are_not_run_when_nobody_is_home(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    native = g.add("switch", "oven_sabbath", "off")
    oven = g.add("switch", "oven", "off")
    c.devices.create_device({"name": "Oven", "entity": oven, "lead_actions": [lead_for(native)]})
    await c.async_set_plan(Plan.AWAY)
    await move(hass, freezer, c, at(30, 16, 15))
    assert g.of("switch", "turn_on") == []


async def test_windows_pause_while_the_native_mode_is_on(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    native = g.add("switch", "ac_shabbat", "off")
    ac = g.add("climate", "salon", "off", **ac_attrs())
    c.devices.create_device(
        {
            "name": "AC",
            "entity": ac,
            "windows": COOL_HOURS,
            "lead_actions": [lead_for(native)],
            "suspend_windows_during_native": True,
        }
    )
    await move(hass, freezer, c, at(30, 16, 15))
    await move(hass, freezer, c, at(30, 16, 35))
    await move(hass, freezer, c, at(30, 20, 5))
    assert g.of("climate") == []  # the appliance runs its own program


async def test_actions_can_only_use_allowed_services(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    siren = g.add("siren", "alarm", "off")
    plug = g.add("switch", "plug", "off")
    for target, action in ((siren, "turn_on"), (plug, "toggle"), ("missing", "turn_on")):
        with pytest.raises(DeviceError):
            c.devices.create_device(
                {
                    "name": "X",
                    "entity": plug,
                    "lead_actions": [{"target": {"entity": target}, "action": action}],
                }
            )


# ----------------------------------------------------------------------- after exit
async def finish(hass, freezer, c, when=None):
    hass.states.async_set("binary_sensor.jewish_calendar_test_issur_melacha_in_effect", "off")
    await move(hass, freezer, c, when or at(31, 17, 29))
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_exit_action_restores_the_state_from_before_the_native_mode(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    native = g.add("switch", "oven_sabbath", "off")
    oven = g.add("switch", "oven", "off")
    c.devices.create_device(
        {
            "name": "Oven",
            "entity": oven,
            "mode": "always",
            "settings": {"on": False},
            "lead_actions": [lead_for(native)],
            "exit_actions": [
                {
                    "target": {"entity": native},
                    "action": "turn_on",
                    "restore": True,
                    "verify": {"entity": native, "state": "off", "timeout_seconds": 10},
                }
            ],
        }
    )
    await move(hass, freezer, c, at(30, 16, 15))
    await reach_entry(hass, freezer, c)
    assert hass.states.get("switch.oven_sabbath").state == "on"
    await finish(hass, freezer, c)
    assert hass.states.get("switch.oven_sabbath").state == "off"  # back to how it was
    assert c.store.data["pending_exit_actions"] == []


async def test_exit_action_is_retried_until_it_works(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    cloud = g.add("switch", "boiler_mode", "on")
    boiler = g.add("switch", "boiler", "off")
    c.devices.create_device(
        {
            "name": "Boiler",
            "entity": boiler,
            "mode": "entry_only",
            "entry_behavior": "none",
            "exit_actions": [
                {
                    "target": {"entity": cloud},
                    "action": "turn_off",
                    "retry_until_minutes": 15,
                    "verify": {"entity": cloud, "state": "off", "timeout_seconds": 5},
                }
            ],
        }
    )
    g.broken.add("switch.boiler_mode")  # the cloud is down
    await reach_entry(hass, freezer, c)
    await finish(hass, freezer, c)
    assert len(c.store.data["pending_exit_actions"]) == 1
    g.broken.clear()
    await move(hass, freezer, c, at(31, 17, 36))
    assert hass.states.get("switch.boiler_mode").state == "off"
    assert c.store.data["pending_exit_actions"] == []


async def test_exit_action_that_never_works_gives_up_and_alerts(hass, jewish_calendar, freezer):
    notify = async_mock_service(hass, "notify", "mobile_app_gil")
    c, g = await start(hass, jewish_calendar, freezer)
    c.store.data["phones"] = [
        {
            "id": "gil",
            "name": "Gil",
            "device_id": None,
            "notify": "notify.mobile_app_gil",
            "device_tracker": "device_tracker.gil",
            "extra_presence_entities": [],
            "receive_notifications": True,
            "counts_for_presence": True,
            "language": "en",
            "channel": "mobile_app",
        }
    ]
    cloud = g.add("switch", "boiler_mode", "on")
    boiler = g.add("switch", "boiler", "off")
    g.broken.add("switch.boiler_mode")
    c.devices.create_device(
        {
            "name": "Boiler",
            "entity": boiler,
            "mode": "entry_only",
            "entry_behavior": "none",
            "exit_actions": [
                {
                    "target": {"entity": cloud},
                    "action": "turn_off",
                    "retry_until_minutes": 5,
                    "verify": {"entity": cloud, "state": "off", "timeout_seconds": 5},
                }
            ],
        }
    )
    await reach_entry(hass, freezer, c)
    await finish(hass, freezer, c)
    await move(hass, freezer, c, at(31, 17, 40))
    await hass.async_block_till_done(wait_background_tasks=True)
    assert c.store.data["pending_exit_actions"] == []
    assert any("Boiler" in m for m in alerts(notify))


# ----------------------------------------------------------------------- safety
async def test_a_time_limit_switches_a_heating_device_off_even_inside_its_window(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    plate = g.add("switch", "hot_plate", "off")
    c.devices.create_device(
        {
            "name": "Plate",
            "entity": plate,
            "safety": {
                "class": "heating",
                "allow_auto_on": True,
                "max_continuous_on_minutes": 60,
                "acks": [{"by": "admin"}],
            },
            "windows": [{"from": "17:00", "to": "23:00", "settings": {"on": True}}],
        }
    )
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 17, 5))
    assert hass.states.get("switch.hot_plate").state == "on"
    await move(hass, freezer, c, at(30, 17, 50))
    assert hass.states.get("switch.hot_plate").state == "on"
    await move(hass, freezer, c, at(30, 18, 6))
    assert hass.states.get("switch.hot_plate").state == "off"
    assert any(e["event"] == "max_on_reached" for e in c.store.data["log"])


async def test_automatic_switch_on_needs_an_ack_and_a_time_limit(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    plate = g.add("switch", "hot_plate", "off")
    for safety in (
        {"class": "heating", "allow_auto_on": True},
        {"class": "heating", "allow_auto_on": True, "acks": [{"by": "a"}]},
        {"class": "heating", "allow_auto_on": True, "max_continuous_on_minutes": 60},
    ):
        with pytest.raises(DeviceError):
            c.devices.create_device({"name": "Plate", "entity": plate, "safety": safety})


async def test_safety_switch_off_is_tried_five_times_and_reported_after_exit(
    hass, jewish_calendar, freezer
):
    notify = async_mock_service(hass, "notify", "mobile_app_gil")
    c, g = await start(hass, jewish_calendar, freezer)
    c.store.data["phones"] = [
        {
            "id": "gil",
            "name": "Gil",
            "device_id": None,
            "notify": "notify.mobile_app_gil",
            "device_tracker": "device_tracker.gil",
            "extra_presence_entities": [],
            "receive_notifications": True,
            "counts_for_presence": True,
            "language": "en",
            "channel": "mobile_app",
        }
    ]
    plate = g.add("switch", "hot_plate", "on")
    g.broken.add("switch.hot_plate")
    c.devices.create_device(
        {"name": "Plate", "entity": plate, "safety": {"class": "heating", "acks": []}}
    )
    await reach_entry(hass, freezer, c)
    assert len(g.of("switch", "turn_off")) == 5
    await finish(hass, freezer, c)
    assert any("Plate" in m and "off" in m for m in alerts(notify))
