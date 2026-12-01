"""The zone engine through a whole Shabbat: entry, dial changes, exit, restart."""

from __future__ import annotations

from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.shabbat_clock.const import EVENT_ENTERED
from custom_components.shabbat_clock.cycle import Phase, Plan

from .conftest import at_helper as at
from .conftest import make_entry, set_calendar
from .test_actuator import register_homeassistant_services

MAIN_RANGES = [{"from": "09:00", "to": "01:00"}]  # on 09:00-01:00, off 01:00-09:00


class House:
    """A living room with two lights, a kitchen light and a separate reading lamp."""

    def __init__(self, hass: HomeAssistant) -> None:
        areas = ar.async_get(hass)
        self.living = areas.async_create("Living Room")
        self.kitchen = areas.async_create("Kitchen")
        registry = er.async_get(hass)
        owner = MockConfigEntry(domain="test")
        owner.add_to_hass(hass)
        self.lights = {}
        for name, area in (
            ("big", self.living),
            ("small", self.living),
            ("lamp", self.living),
            ("kitchen", self.kitchen),
        ):
            item = registry.async_get_or_create(
                "light", "test", name, suggested_object_id=name, config_entry=owner
            )
            registry.async_update_entity(item.entity_id, area_id=area.id)
            self.lights[name] = item
            hass.states.async_set(item.entity_id, "off")
        self.calls = register_homeassistant_services(
            hass, lambda entity, on, number: "on" if on else "off"
        )

    def state(self, hass: HomeAssistant, name: str) -> str:
        return hass.states.get(f"light.{name}").state

    def snapshot(self, hass: HomeAssistant) -> dict[str, str]:
        return {name: self.state(hass, name) for name in self.lights}


async def go(hass, jewish_calendar, freezer, when, **settings):
    freezer.move_to(when)
    set_calendar(hass, jewish_calendar)
    entry = make_entry(None, **settings)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry.runtime_data


async def move(hass, freezer, c, when) -> None:
    freezer.move_to(when)
    await c.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)


async def start_home(hass, jewish_calendar, freezer, house, *, zones, **settings):
    """Set up at Friday 14:00, create zones, let the safe default pick home."""
    c = await go(hass, jewish_calendar, freezer, at(30, 14), **settings)
    for fields, rooms in zones:
        c.engine.create_zone(fields, rooms=rooms)
    await move(hass, freezer, c, at(30, 16, 5))
    assert c.cycle.plan is Plan.HOME
    return c


def main_zone(house, **extra):
    fields = {"name": "Main", "on_ranges": MAIN_RANGES, **extra}
    return fields, [house.living.id, house.kitchen.id]


# ----------------------------------------------------------------------- entry
async def test_lights_come_on_at_entry_when_the_dial_says_on(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    assert set(house.snapshot(hass).values()) == {"off"}  # nothing before Shabbat
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.ACTIVE
    assert set(house.snapshot(hass).values()) == {"on"}
    assert c.cycle.actions_done == 4
    assert {k: v for k, v in c.cycle.sent.items() if k.startswith("zone:")} == {"zone:main": "on"}


async def test_the_dial_range_started_before_entry_still_turns_on_at_entry(
    hass, jewish_calendar, freezer
):
    """On 09:00-01:00 and entry at 16:35: no command 'at 09:00' exists, the state does."""
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "big") == "on"


async def test_a_range_that_starts_after_entry_waits_for_its_time(hass, jewish_calendar, freezer):
    house = House(hass)
    zone = {"name": "Evening", "on_ranges": [{"from": "18:00", "to": "23:00"}]}
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[(zone, [house.living.id])])
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "big") == "off"  # entry: the dial says off
    await move(hass, freezer, c, at(30, 17, 59))
    assert house.state(hass, "big") == "off"
    await move(hass, freezer, c, at(30, 18, 0))
    assert house.state(hass, "big") == "on"
    await move(hass, freezer, c, at(30, 23, 0))
    assert house.state(hass, "big") == "off"


async def test_the_dial_drives_the_whole_night(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    await move(hass, freezer, c, at(31, 0, 59))
    assert house.state(hass, "big") == "on"
    await move(hass, freezer, c, at(31, 1, 0))
    assert house.snapshot(hass) == dict.fromkeys(house.lights, "off")
    await move(hass, freezer, c, at(31, 8, 59))
    assert house.state(hass, "big") == "off"
    await move(hass, freezer, c, at(31, 9, 0))
    assert set(house.snapshot(hass).values()) == {"on"}


async def test_always_on_zone_is_on_from_entry_and_never_touched_again(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    zone = {"name": "WC", "mode": "always_on", "on_ranges": []}
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[(zone, [house.kitchen.id])])
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "kitchen") == "on"
    house.calls.clear()
    await move(hass, freezer, c, at(31, 3, 0))
    await move(hass, freezer, c, at(31, 12, 0))
    assert house.calls == []


async def test_entry_behavior_overrides_the_dial_until_it_next_changes(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    zone = {
        "name": "Evening",
        "entry_behavior": "on",
        "on_ranges": [{"from": "20:00", "to": "23:00"}],
    }
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[(zone, [house.living.id])])
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "big") == "on"  # forced on at entry, though the dial is off
    await move(hass, freezer, c, at(30, 17, 30))
    await move(hass, freezer, c, at(30, 19, 59))
    assert house.state(hass, "big") == "on"  # the next minutes do not undo it
    await move(hass, freezer, c, at(30, 23, 0))
    assert house.state(hass, "big") == "off"  # the dial's own change applies


async def test_entry_behavior_off(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(
        hass, jewish_calendar, freezer, house, zones=[main_zone(house, entry_behavior="off")]
    )
    await move(hass, freezer, c, at(30, 16, 35))
    assert set(house.snapshot(hass).values()) == {"off"}


async def test_disabled_zone_is_never_touched(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(
        hass, jewish_calendar, freezer, house, zones=[main_zone(house, enabled=False)]
    )
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.calls == []


async def test_zones_are_independent_and_a_lamp_can_have_its_own_clock(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    reading = c.engine.create_zone(
        {"name": "Reading", "on_ranges": [{"from": "20:00", "to": "22:00"}]}
    )
    c.engine.set_light_override(house.lights["lamp"].id, reading.id)

    await move(hass, freezer, c, at(30, 16, 35))
    assert house.state(hass, "big") == "on"
    assert house.state(hass, "lamp") == "off"  # on the reading clock, not the main one
    await move(hass, freezer, c, at(30, 20, 0))
    assert house.state(hass, "lamp") == "on"
    await move(hass, freezer, c, at(30, 22, 0))
    assert house.state(hass, "lamp") == "off"
    assert house.state(hass, "big") == "on"


# ----------------------------------------------------------------------- restraint
async def test_nothing_is_sent_again_while_nothing_changes(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    house.calls.clear()
    for minute in (36, 37, 50):
        await move(hass, freezer, c, at(30, 16, minute))
    await move(hass, freezer, c, at(30, 22, 0))
    assert house.calls == []


async def test_a_manual_change_is_not_overridden(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    hass.states.async_set("light.big", "off")  # someone switches it off by hand
    house.calls.clear()
    await move(hass, freezer, c, at(30, 17, 0))
    await move(hass, freezer, c, at(30, 21, 0))
    assert house.state(hass, "big") == "off"
    assert house.calls == []


async def test_the_next_boundary_is_scheduled_exactly(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.engine.next_boundary(c.cycle, at(30, 16, 35)) == at(31, 1, 0)
    assert c.engine.next_boundary(c.cycle, at(31, 1, 0)) == at(31, 9, 0)


# ----------------------------------------------------------------------- exit
async def test_exit_action_runs_when_shabbat_ends(hass, jewish_calendar, freezer):
    house = House(hass)
    zone = main_zone(house, exit_action="off")
    keep = ({"name": "Keep", "exit_action": "none", "mode": "always_on"}, [])
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[zone, keep])
    c.engine.set_light_override(house.lights["lamp"].id, "keep")
    await move(hass, freezer, c, at(30, 16, 35))
    assert set(house.snapshot(hass).values()) == {"on"}
    hass.states.async_set("binary_sensor.jewish_calendar_test_issur_melacha_in_effect", "off")
    await move(hass, freezer, c, at(31, 17, 29))
    assert c.cycle is None
    assert house.state(hass, "big") == "off"
    assert house.state(hass, "kitchen") == "off"
    assert house.state(hass, "lamp") == "on"  # exit_action none


# ----------------------------------------------------------------------- not home / dry run
async def test_when_away_the_zones_do_nothing(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await go(hass, jewish_calendar, freezer, at(30, 14))
    c.engine.create_zone(*[main_zone(house)[0]], rooms=main_zone(house)[1])
    await c.async_set_plan(Plan.AWAY)
    await move(hass, freezer, c, at(30, 17))
    assert c.phase is Phase.WAITING_EXIT
    # the zones never switch anything on; the only thing sent is the single "away: all off"
    assert [kind for kind, _ in house.calls] == ["off"]


async def test_dry_run_changes_no_light_but_logs_everything(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(
        hass, jewish_calendar, freezer, house, zones=[main_zone(house)], dry_run=True
    )
    await move(hass, freezer, c, at(30, 16, 35))
    assert house.calls == []
    assert set(house.snapshot(hass).values()) == {"off"}
    dry = [e for e in c.store.data["log"] if e["event"] == "dry_run_action"]
    assert dry and dry[0]["state"] == "on"
    assert sorted(dry[0]["targets"]) == ["light.big", "light.kitchen", "light.lamp", "light.small"]


async def test_a_dead_light_is_recorded_and_the_cycle_goes_on(hass, jewish_calendar, freezer):
    house = House(hass)
    hass.states.async_set("light.small", "unavailable")
    hass.services.async_remove("homeassistant", "turn_on")

    async def only_working_lights(call) -> None:
        for entity in call.data["entity_id"]:
            if entity != "light.small":
                hass.states.async_set(entity, "on")

    hass.services.async_register("homeassistant", "turn_on", only_working_lights)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.ACTIVE
    assert "light.small" in c.cycle.failures
    assert house.state(hass, "big") == "on"


# ----------------------------------------------------------------------- restart
async def test_restart_with_keep_sends_nothing_and_does_not_repeat_the_event(
    hass, jewish_calendar, freezer
):
    entered = []
    hass.bus.async_listen(EVENT_ENTERED, entered.append)
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 17))
    assert len(entered) == 1
    hass.states.async_set("light.big", "off")  # changed by hand before the restart
    house.calls.clear()

    entry = c.entry
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    restored = entry.runtime_data
    await move(hass, freezer, restored, at(30, 17, 5))

    assert restored.phase is Phase.ACTIVE
    assert len(entered) == 1  # not announced a second time
    assert house.calls == []  # 'keep' leaves the lights alone
    assert house.state(hass, "big") == "off"


async def test_restart_with_reapply_restores_the_desired_state(hass, jewish_calendar, freezer):
    house = House(hass)
    c = await start_home(
        hass,
        jewish_calendar,
        freezer,
        house,
        zones=[main_zone(house)],
        restart_policy="reapply",
    )
    await move(hass, freezer, c, at(30, 17))
    hass.states.async_set("light.big", "off")
    house.calls.clear()

    entry = c.entry
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert house.state(hass, "big") == "on"


async def test_changes_made_during_downtime_are_applied_at_the_next_boundary_only(
    hass, jewish_calendar, freezer
):
    house = House(hass)
    c = await start_home(hass, jewish_calendar, freezer, house, zones=[main_zone(house)])
    await move(hass, freezer, c, at(30, 17))
    entry = c.entry
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    freezer.move_to(at(31, 1, 30))  # HA was down across 01:00
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    # 'keep': the lights are not touched on the way up ...
    assert house.state(hass, "big") == "on"
    # ... and the dial takes over again at its next change (09:00)
    await move(hass, freezer, entry.runtime_data, at(31, 9, 0) - timedelta(minutes=0))
    assert house.state(hass, "big") == "on"
