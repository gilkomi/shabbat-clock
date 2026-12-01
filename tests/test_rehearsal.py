"""Rehearsal ("test cycle"): a whole cycle on a weekday that only touches what it may."""

from __future__ import annotations

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from custom_components.shabbat_clock.const import EVENT_ENTERED
from custom_components.shabbat_clock.cycle import CycleRecord, Phase
from custom_components.shabbat_clock.rehearsal import Rehearsal, restore, snapshot

from .conftest import at_helper as at
from .test_actuator import make, register_homeassistant_services
from .test_circuit_engine import House, go, main_zone, move


async def no_wait(_: float) -> None:
    return None


async def setup_test_week(hass, jewish_calendar, freezer, house):
    """Monday 26 Oct, 10:00: nothing is going on, one zone exists."""
    c = await go(hass, jewish_calendar, freezer, at(26, 10))
    fields, rooms = main_zone(house)
    c.engine.create_zone(fields, rooms=rooms)
    c.actuator._sleep = no_wait
    return c


async def run_to_the_end(hass, freezer, c, *, minutes=range(3, 45, 2)):
    for minute in minutes:
        await move(hass, freezer, c, at(26, 10, 0).replace(minute=0) + _delta(minute))
    await hass.async_block_till_done(wait_background_tasks=True)


def _delta(minutes: int):
    from datetime import timedelta

    return timedelta(minutes=minutes)


async def test_only_live_entities_are_operated_and_put_back(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await setup_test_week(hass, jewish_calendar, freezer, house)
    entered = []
    hass.bus.async_listen(EVENT_ENTERED, lambda event: entered.append(event))

    summary = await c.async_start_test(
        entry_in_minutes=2,
        duration_minutes=40,
        live=["light.big"],
        faults={},
    )
    assert summary["cycle_id"].startswith("test-")
    await run_to_the_end(hass, freezer, c)

    assert c.cycle is None
    # the one live light was switched on during the test and put back at the end
    assert house.state(hass, "big") == "off"
    assert [kind for kind, ents in house.calls if "light.big" in ents][:1] == ["on"]
    # nothing else was ever commanded
    assert all(set(ents) <= {"light.big"} for _, ents in house.calls)
    assert house.state(hass, "kitchen") == "off"
    log = c.store.data["log"]
    assert any(e["event"] == "dry_run_action" for e in log)
    report = next(e for e in log if e["event"] == "test_report")
    assert report["passed"] and report["restored"] == {"light.big": True}
    # a rehearsal tells nobody and is not a Shabbat
    assert entered == []
    assert not any(e["event"] in ("suspended", "question_sent") for e in log)
    assert c.store.data.get("last_finished_cycle") != summary["cycle_id"]
    assert c.actuator.rehearsal is None


async def test_an_injected_fault_is_overcome_by_the_follow_up(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await setup_test_week(hass, jewish_calendar, freezer, house)
    await c.async_start_test(
        entry_in_minutes=2,
        duration_minutes=40,
        live=["light.big", "light.small"],
        faults={"light.big": 4},  # more than one batch of attempts can overcome
    )
    await move(hass, freezer, c, at(26, 10, 3))
    assert c.phase is Phase.ACTIVE
    assert house.state(hass, "small") == "on"
    assert house.state(hass, "big") == "off"  # missed the command
    assert c.cycle.sent.get("retry:zone:main")
    for minute in (5, 6, 8, 10, 12):
        await move(hass, freezer, c, at(26, 10, minute))
    assert house.state(hass, "big") == "on"
    log = c.store.data["log"]
    assert sum(1 for e in log if e["event"] == "fault_injected") == 4
    assert any(e["event"] == "retry_recovered" for e in log)

    await c.async_stop_test()
    await hass.async_block_till_done(wait_background_tasks=True)
    report = next(e for e in c.store.data["log"] if e["event"] == "test_report")
    assert report["faults_injected"] == 4 and report["retries_recovered"] >= 1
    assert report["passed"]
    assert house.state(hass, "big") == "off" and house.state(hass, "small") == "off"


async def test_stopping_early_puts_everything_back(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await setup_test_week(hass, jewish_calendar, freezer, house)
    await c.async_start_test(entry_in_minutes=1, duration_minutes=60, live=["light.big"], faults={})
    await move(hass, freezer, c, at(26, 10, 3))
    assert house.state(hass, "big") == "on"
    await c.async_stop_test()
    await hass.async_block_till_done(wait_background_tasks=True)
    assert c.cycle is None
    assert house.state(hass, "big") == "off"
    with pytest.raises(HomeAssistantError):
        await c.async_stop_test()


async def test_a_test_cannot_start_once_the_real_shabbat_cycle_exists(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    c = await go(hass, jewish_calendar, freezer, at(29, 20))  # Thursday evening
    c.engine.create_zone(*[main_zone(house)[0]], rooms=main_zone(house)[1])
    with pytest.raises(HomeAssistantError, match="already exists"):
        await c.async_start_test(
            entry_in_minutes=2, duration_minutes=40, live=["light.big"], faults={}
        )
    assert c.cycle.test is None and c.actuator.rehearsal is None


async def test_the_boiler_can_never_be_live(hass, jewish_calendar, freezer):
    c = await go(hass, jewish_calendar, freezer, at(26, 10))
    hass.states.async_set("switch.dolphin_shabbat", "off")
    with pytest.raises(HomeAssistantError, match="boiler"):
        await c.async_start_test(
            entry_in_minutes=2, duration_minutes=40, live=["switch.dolphin_shabbat"], faults={}
        )
    with pytest.raises(HomeAssistantError, match="Unknown entity"):
        await c.async_start_test(
            entry_in_minutes=2, duration_minutes=40, live=["light.nope"], faults={}
        )
    with pytest.raises(HomeAssistantError, match="live entities"):
        await c.async_start_test(
            entry_in_minutes=2, duration_minutes=40, live=[], faults={"light.big": 1}
        )


async def test_only_one_cycle_at_a_time(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await setup_test_week(hass, jewish_calendar, freezer, house)
    await c.async_start_test(entry_in_minutes=2, duration_minutes=40, live=[], faults={})
    with pytest.raises(HomeAssistantError, match="already exists"):
        await c.async_start_test(entry_in_minutes=2, duration_minutes=40, live=[], faults={})
    await c.async_stop_test()
    await hass.async_block_till_done(wait_background_tasks=True)


# ----------------------------------------------------------------------- actuator limits
async def test_commands_to_a_live_entity_are_paced_and_capped(hass: HomeAssistant) -> None:
    actuator, store = await make(hass)
    waits: list[float] = []

    async def record(seconds: float) -> None:
        waits.append(seconds)

    actuator._sleep = record
    actuator.rehearsal = Rehearsal(live={"light.a"}, max_commands=2)
    calls = register_homeassistant_services(hass, lambda e, on, n: "on" if on else "off")
    await actuator.apply("k", ["light.a", "light.other"], True, reason="t")
    await actuator.apply("k", ["light.a"], False, reason="t")
    await actuator.apply("k", ["light.a"], True, reason="t")  # the third: over the cap
    assert [kind for kind, _ in calls] == ["on", "off"]
    assert any(w > 25 for w in waits)  # the gap before the second command
    assert any(e["event"] == "test_cap_reached" for e in store.data["log"])
    assert any(
        e["event"] == "dry_run_action" and e["targets"] == ["light.other"]
        for e in store.data["log"]
    )


async def test_restore_puts_a_cover_and_a_light_back(hass: HomeAssistant) -> None:
    hass.states.async_set("cover.shutter", "open", {"current_position": 40})
    hass.states.async_set("light.x", "on")
    shot = snapshot(hass, ["cover.shutter", "light.x", "light.gone"])
    assert set(shot) == {"cover.shutter", "light.x"}
    seen: list[tuple[str, dict]] = []

    async def cover_position(call) -> None:
        seen.append(("cover", dict(call.data)))

    async def turn(call) -> None:
        seen.append((call.service, dict(call.data)))

    hass.services.async_register("cover", "set_cover_position", cover_position)
    hass.services.async_register("homeassistant", "turn_on", turn)
    hass.states.async_set("cover.shutter", "open", {"current_position": 100})
    hass.states.async_set("light.x", "off")
    waits: list[float] = []

    async def wait(seconds: float) -> None:
        waits.append(seconds)

    result = await restore(hass, shot, wait=wait, seconds_to_wait=lambda e: 5.0)
    assert result == {"cover.shutter": True, "light.x": True}
    assert ("cover", {"entity_id": "cover.shutter", "position": 40}) in seen
    assert ("turn_on", {"entity_id": ["light.x"]}) in seen
    assert waits == [5.0, 5.0]


def test_the_test_record_survives_storage() -> None:
    from .conftest import at_helper

    cycle = CycleRecord(
        cycle_id="test-1",
        candle_lighting=at_helper(26, 10),
        havdalah=at_helper(26, 11),
        entry_at=at_helper(26, 10),
        exit_at=at_helper(26, 11),
    )
    cycle.test = {"live": ["light.a"], "faults": {"light.a": 2}, "snapshot": {}}
    assert CycleRecord.from_dict(cycle.to_dict()).test == cycle.test
    assert CycleRecord.from_dict({**cycle.to_dict(), "test": None}).test is None
