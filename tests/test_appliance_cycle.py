"""Appliance cycles (spec 10א.14): a stand-in dishwasher started inside a time window."""

from __future__ import annotations

import pytest
from homeassistant.core import ServiceCall

from custom_components.shabbat_clock.appliance_cycle import (
    CycleConfigError,
    condition_holds,
    normalize_cycle,
)
from custom_components.shabbat_clock.const import CONF_DRY_RUN
from custom_components.shabbat_clock.devices import DeviceError

from .conftest import at_helper as at
from .test_circuit_engine import go, move
from .test_device_engine import Gadgets, reach_entry

WINDOW = {"id": "night", "from": "20:30", "to": "22:30", "settings": {"program": "eco"}}
ACK = [{"by": "admin"}]


class Dishwasher:
    """Entities with the behaviour that matters: press starts a run when it is ready."""

    def __init__(self, hass, g: Gadgets, *, powered: str = "on", door: str = "off") -> None:
        self.hass = hass
        self.g = g
        self.calls: list[str] = []
        self.press_works = True
        self.power = g.add("switch", "dw_power", powered)
        self.program = g.add("select", "dw_program", "none", options=["eco", "fast", "none"])
        self.start = g.add("button", "dw_start", "unknown")
        self.door = g.add("binary_sensor", "dw_door", door)
        self.status = g.add("sensor", "dw_status", "idle")
        self.watts = g.add("sensor", "dw_watts", "0")
        hass.services.async_register("button", "press", self._press)
        hass.services.async_register("select", "select_option", self._select)

    async def _press(self, call: ServiceCall) -> None:
        self.calls.append("press")
        if self.press_works:
            self.hass.states.async_set("sensor.dw_status", "running")
            self.hass.states.async_set("sensor.dw_watts", "1800")

    async def _select(self, call: ServiceCall) -> None:
        self.calls.append(f"select:{call.data['option']}")
        self.hass.states.async_set(
            "select.dw_program", call.data["option"], {"options": ["eco", "fast", "none"]}
        )

    def config(self, **extra) -> dict:
        return {
            "prepare_steps": [
                {
                    "entity": self.power,
                    "action": "turn_on",
                    "verify": {"state": "on", "timeout_seconds": 10},
                },
                {
                    "entity": self.program,
                    "action": "select_option",
                    "data": {"option": "{{program}}"},
                    "verify": {"state": "{{program}}", "timeout_seconds": 10},
                },
            ],
            "ready_when": [
                {"entity": self.door, "state": "off", "label": "door_closed"},
                {"entity": self.status, "not_in": ["running", "pause"], "label": "idle"},
            ],
            "started_when": {"entity": self.status, "in": ["running"], "timeout_minutes": 5},
            "finished_when": {"entity": self.watts, "below": 5, "stable_minutes": 10},
            "retry_every_minutes": 10,
            "max_starts_per_shabbat": 2,
            **extra,
        }

    def create(self, c, *, windows=None, **extra):
        return c.devices.create_device(
            {
                "name": "Dishwasher",
                "entity": self.start,
                "windows": windows if windows is not None else [WINDOW],
                "safety": {"acks": ACK},
                "cycle": self.config(**extra),
            }
        )


async def begin(hass, jewish_calendar, freezer, **settings):
    c = await go(hass, jewish_calendar, freezer, at(30, 14), **settings)
    return c, Gadgets(hass)


def starts(c, device) -> int:
    return c.devices.cycles.starts_done(c.cycle, device.id)


# ----------------------------------------------------------------------- pure parts
def test_conditions():
    class S:
        def __init__(self, state):
            self.state = state

    assert condition_holds({"state": "on"}, S("on"))
    assert condition_holds({"in": ["a", "b"]}, S("b"))
    assert condition_holds({"not_in": ["running"]}, S("idle"))
    assert condition_holds({"below": 5}, S("2.5"))
    assert not condition_holds({"below": 5}, S("abc"))
    assert not condition_holds({"above": 5}, S("4"))
    for unreadable in ("unavailable", "unknown"):  # never a reason to act
        assert not condition_holds({"not_in": ["running"]}, S(unreadable))
        assert not condition_holds({"below": 5}, S(unreadable))
    assert not condition_holds({"state": "on"}, None)


def test_a_cycle_needs_ready_conditions_and_valid_numbers():
    with pytest.raises(CycleConfigError):
        normalize_cycle({"ready_when": []})
    with pytest.raises(CycleConfigError):
        normalize_cycle({"ready_when": [{"entity": "x", "state": "on", "below": 1}]})
    with pytest.raises(CycleConfigError):
        normalize_cycle(
            {"ready_when": [{"entity": "x", "state": "on"}], "max_starts_per_shabbat": 0}
        )
    ok = normalize_cycle({"ready_when": [{"entity": "x", "state": "on"}]})
    assert ok["max_starts_per_shabbat"] == 2 and ok["retry_every_minutes"] == 10
    assert normalize_cycle(None) is None


# ----------------------------------------------------------------------- validation
async def test_a_cycle_device_is_validated(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    base = {
        "name": "Dishwasher",
        "entity": dw.start,
        "windows": [WINDOW],
        "safety": {"acks": ACK},
        "cycle": dw.config(),
    }
    device = c.devices.create_device(base)
    assert device.is_cycle and device.safety_class == "appliance"
    assert device.entry_behavior == "none" and device.away_action == "none"

    with pytest.raises(DeviceError, match="acknowledgement"):
        c.devices.create_device({**base, "safety": {}})
    with pytest.raises(DeviceError, match="at least one window"):
        c.devices.create_device({**base, "windows": []})
    with pytest.raises(DeviceError, match=r"(?i)program"):
        c.devices.create_device({**base, "windows": [{**WINDOW, "settings": {"program": "turbo"}}]})
    with pytest.raises(DeviceError, match=r"(?i)program"):
        c.devices.create_device({**base, "windows": [{**WINDOW, "settings": {}}]})
    with pytest.raises(DeviceError, match="only accept"):
        c.devices.create_device({**base, "windows": [{**WINDOW, "settings": {"on": True}}]})
    with pytest.raises(DeviceError, match="cannot start"):
        c.devices.create_device({**base, "entity": dw.status})
    bad_step = dw.config(prepare_steps=[{"entity": dw.door, "action": "turn_on"}])
    with pytest.raises(DeviceError, match="not an allowed step"):
        c.devices.create_device({**base, "cycle": bad_step})


# ----------------------------------------------------------------------- starting
async def test_a_run_starts_in_its_window_after_the_steps(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g, powered="off")
    device = dw.create(c)
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 19, 0))
    assert dw.calls == []  # before the window nothing happens

    await move(hass, freezer, c, at(30, 20, 31))
    assert dw.calls == ["select:eco", "press"]
    assert hass.states.get("switch.dw_power").state == "on"  # prepared first
    assert starts(c, device) == 1

    await move(hass, freezer, c, at(30, 20, 45))
    await move(hass, freezer, c, at(30, 21, 30))
    assert dw.calls.count("press") == 1  # a run in progress is never started again


async def test_it_waits_for_the_door_and_starts_when_it_is_ready(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g, door="on")  # open
    device = dw.create(c)
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 31))
    assert dw.calls == []
    assert any(
        e["event"] == "cycle_not_ready" and e["missing"] == ["door_closed"]
        for e in c.store.data["log"]
    )

    hass.states.async_set("binary_sensor.dw_door", "off")
    await move(hass, freezer, c, at(30, 20, 38))
    assert dw.calls == []  # the retry delay has not passed
    await move(hass, freezer, c, at(30, 20, 42))
    assert dw.calls.count("press") == 1 and starts(c, device) == 1


async def test_a_window_that_never_became_ready_is_reported_missed(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g, door="on")
    dw.create(c)
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 31))
    await move(hass, freezer, c, at(30, 22, 40))
    assert dw.calls == []
    assert any(e["event"] == "cycle_missed" for e in c.store.data["log"])
    assert "button.dw_start" in c.cycle.failures


async def test_an_unreadable_sensor_never_starts_a_run(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    hass.states.async_set("binary_sensor.dw_door", "unavailable")
    dw.create(c)
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 40))
    assert dw.calls == []


async def test_a_start_that_did_not_take_is_tried_again_and_not_counted(
    hass, jewish_calendar, freezer
):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    dw.press_works = False
    device = dw.create(c)
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 31))
    assert dw.calls.count("press") == 1 and starts(c, device) == 0

    await move(hass, freezer, c, at(30, 20, 38))  # past the 5 minute check
    assert any(e["event"] == "cycle_not_started" for e in c.store.data["log"])
    dw.press_works = True
    await move(hass, freezer, c, at(30, 20, 45))
    assert dw.calls.count("press") == 2 and starts(c, device) == 1


async def test_the_number_of_starts_is_capped(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    second = {"id": "day", "from": "13:00", "to": "15:00", "settings": {"program": "fast"}}
    device = dw.create(c, windows=[WINDOW, second], max_starts_per_shabbat=1)
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(31, 0, 0))
    await move(hass, freezer, c, at(30, 20, 31))
    assert starts(c, device) == 1
    hass.states.async_set("sensor.dw_status", "idle")
    hass.states.async_set("sensor.dw_watts", "0")
    await move(hass, freezer, c, at(31, 13, 5))
    assert dw.calls.count("press") == 1  # the second window is over the limit


async def test_a_finished_run_follows_the_power_and_runs_the_after_steps(
    hass, jewish_calendar, freezer
):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    off = [{"entity": dw.power, "action": "turn_off"}]
    device = dw.create(c, after_finish_steps=off)
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 31))
    assert starts(c, device) == 1
    await move(hass, freezer, c, at(30, 21, 0))
    assert hass.states.get("switch.dw_power").state == "on"  # still washing

    hass.states.async_set("sensor.dw_watts", "1")
    await move(hass, freezer, c, at(30, 22, 40))  # follows it past the end of the window
    assert hass.states.get("switch.dw_power").state == "on"  # not stable long enough yet
    await move(hass, freezer, c, at(30, 22, 55))
    assert hass.states.get("switch.dw_power").state == "off"
    assert any(e["event"] == "cycle_finished" for e in c.store.data["log"])


async def test_dry_run_only_logs(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer, **{CONF_DRY_RUN: True})
    dw = Dishwasher(hass, g, powered="off")
    dw.create(c)
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 31))
    await move(hass, freezer, c, at(30, 20, 50))
    assert dw.calls == [] and hass.states.get("switch.dw_power").state == "off"
    logged = [e for e in c.store.data["log"] if e["event"] == "dry_run_action"]
    assert len([e for e in logged if e.get("reason") == "cycle_start"]) == 1  # once


async def test_a_skipped_device_never_starts(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    device = dw.create(c)
    await reach_entry(hass, freezer, c)
    c.cycle.skips[c.devices.device_key(device.id)] = "off"
    await move(hass, freezer, c, at(30, 20, 40))
    assert dw.calls == []


async def test_entry_leaves_a_cycle_device_alone(hass, jewish_calendar, freezer):
    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    dw.create(c)
    await reach_entry(hass, freezer, c)
    assert dw.calls == [] and hass.states.get("switch.dw_power").state == "on"
    assert g.of("switch", "turn_off") == []


async def test_away_never_starts_or_stops_a_cycle_device(hass, jewish_calendar, freezer):
    from custom_components.shabbat_clock.cycle import Plan

    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    dw.create(c)
    await c.async_set_plan(Plan.AWAY)
    await move(hass, freezer, c, at(30, 16, 35))
    await move(hass, freezer, c, at(30, 20, 40))
    assert dw.calls == [] and g.of("switch", "turn_off") == []


def _registry_id(hass, entity_id: str) -> str:
    from homeassistant.helpers import entity_registry as er

    return er.async_get(hass).async_get(entity_id).id


async def test_the_api_takes_entity_ids_and_shows_them_back(hass, jewish_calendar, freezer):
    from custom_components.shabbat_clock.config_services import resolve_device_fields
    from custom_components.shabbat_clock.websocket_api import _device_view

    c, g = await begin(hass, jewish_calendar, freezer)
    Dishwasher(hass, g)
    typed = {
        "name": "Dishwasher",
        "entity": "button.dw_start",
        "windows": [WINDOW],
        "safety": {"acks": ACK},
        "cycle": {
            "prepare_steps": [
                {
                    "entity": "switch.dw_power",
                    "action": "turn_on",
                    "verify": {"entity": "switch.dw_power", "state": "on"},
                }
            ],
            "ready_when": [{"entity": "binary_sensor.dw_door", "state": "off"}],
            "started_when": {"entity": "sensor.dw_status", "in": ["running"]},
            "finished_when": {"entity": "sensor.dw_watts", "below": 5},
        },
    }
    device = c.devices.create_device(resolve_device_fields(hass, typed))
    assert device.cycle["ready_when"][0]["entity"] == _registry_id(hass, "binary_sensor.dw_door")
    shown = _device_view(c, device, at(30, 20, 0))
    assert shown["cycle"]["ready_when"][0]["entity"] == "binary_sensor.dw_door"
    assert shown["cycle"]["prepare_steps"][0]["verify"]["entity"] == "switch.dw_power"
    assert shown["cycle"]["finished_when"]["entity"] == "sensor.dw_watts"


async def test_the_preview_lists_each_run_that_may_start(hass, jewish_calendar, freezer):
    from custom_components.shabbat_clock.simulate import simulate

    c, g = await begin(hass, jewish_calendar, freezer)
    dw = Dishwasher(hass, g)
    second = {"id": "day", "from": "13:00", "to": "15:00", "settings": {"program": "fast"}}
    device = dw.create(c, windows=[WINDOW, second])
    await reach_entry(hass, freezer, c)
    events = [e for e in simulate(c)["events"] if e["id"] == device.id]
    assert [e["what"] for e in events] == ["start run (eco)", "start run (fast)"]
    assert all(e["reason"] == "cycle" for e in events)
    assert dw.calls == []  # a preview never operates anything

    c.cycle.skips[c.devices.device_key(device.id)] = "off"
    assert not [e for e in simulate(c)["events"] if e["id"] == device.id]


async def test_the_preview_works_before_the_cycle_is_fixed(hass, jewish_calendar, freezer):
    from custom_components.shabbat_clock.simulate import simulate

    c = await go(hass, jewish_calendar, freezer, at(26, 12))  # the middle of the week
    assert c.cycle is None
    dw = Dishwasher(hass, Gadgets(hass))
    device = dw.create(c)
    result = simulate(c)
    assert result["projected"] is True
    assert [e["what"] for e in result["events"] if e["id"] == device.id] == ["start run (eco)"]
