"""The device engine through a whole Shabbat, with stand-in air conditioners and shutters."""

from __future__ import annotations

import pytest
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.shabbat_clock.cycle import Phase, Plan
from custom_components.shabbat_clock.devices import DeviceError

from .conftest import at_helper as at
from .test_circuit_engine import go, move

COOL_HOURS = [
    {"from": "20:00", "to": "23:00", "settings": {"hvac_mode": "cool", "temperature": 24}},
    {
        "from": "23:00",
        "to": "06:00",
        "settings": {"hvac_mode": "cool", "temperature": 26, "fan_mode": "low"},
    },
]


class Gadgets:
    """Entities in the registry whose services change their state and are recorded."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.calls: list[tuple[str, str, dict]] = []
        self.broken: set[str] = set()  # entity ids that ignore every command
        self.registry = er.async_get(hass)
        self.owner = MockConfigEntry(domain="test")
        self.owner.add_to_hass(hass)
        for domain, services in {
            "switch": ("turn_on", "turn_off"),
            "input_boolean": ("turn_on", "turn_off"),
            "fan": ("turn_on", "turn_off", "set_direction", "oscillate"),
            "climate": (
                "set_hvac_mode",
                "set_temperature",
                "set_fan_mode",
                "set_preset_mode",
                "set_swing_mode",
            ),
            "cover": ("open_cover", "close_cover", "set_cover_position", "set_cover_tilt_position"),
            "media_player": ("turn_off", "volume_set", "volume_mute"),
            "scene": ("turn_on",),
            "script": ("turn_on",),
        }.items():
            for service in services:
                hass.services.async_register(domain, service, self._handler(domain, service))

    def add(self, domain: str, name: str, state: str, **attributes) -> str:
        item = self.registry.async_get_or_create(
            domain, "test", name, suggested_object_id=name, config_entry=self.owner
        )
        self.hass.states.async_set(item.entity_id, state, attributes)
        return item.id

    def _handler(self, domain: str, service: str):
        async def run(call: ServiceCall) -> None:
            data = dict(call.data)
            self.calls.append((domain, service, data))
            entity = data["entity_id"]
            if entity in self.broken:
                return
            current = self.hass.states.get(entity)
            state, attrs = current.state, dict(current.attributes)
            if service == "turn_on":
                state = "on"
                attrs.update({k: v for k, v in data.items() if k in ("percentage", "preset_mode")})
            elif service == "turn_off":
                state = "off"
            elif service == "set_hvac_mode":
                state = data["hvac_mode"]
            elif service == "set_temperature":
                state = data.get("hvac_mode", state)
                attrs.update({k: v for k, v in data.items() if k != "entity_id"})
            elif service in ("set_fan_mode", "set_preset_mode", "set_swing_mode"):
                key = service.removeprefix("set_")
                attrs[key] = data[key]
            elif service == "close_cover":
                state, attrs["current_position"] = "closed", 0
            elif service == "open_cover":
                state, attrs["current_position"] = "open", 100
            elif service == "set_cover_position":
                attrs["current_position"] = data["position"]
                state = "open" if data["position"] else "closed"
            self.hass.states.async_set(entity, state, attrs)

        return run

    def of(self, domain: str, service: str | None = None) -> list[dict]:
        return [d for dom, svc, d in self.calls if dom == domain and service in (None, svc)]


def ac_attrs(**extra):
    return {
        "hvac_modes": ["off", "cool", "heat"],
        "min_temp": 16,
        "max_temp": 30,
        "fan_modes": ["low", "high"],
        **extra,
    }


async def start(hass, jewish_calendar, freezer, **settings):
    """Set up before Shabbat; the caller adds devices, then runs ``reach_entry``."""
    c = await go(hass, jewish_calendar, freezer, at(30, 14), **settings)
    return c, Gadgets(hass)


async def reach_entry(hass, freezer, c):
    await move(hass, freezer, c, at(30, 16, 5))
    assert c.cycle.plan is Plan.HOME
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.ACTIVE


# ----------------------------------------------------------------------- air conditioner
async def test_air_conditioner_follows_its_windows_without_switching_off_in_between(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    c.devices.create_device({"name": "Salon AC", "entity": ac, "windows": COOL_HOURS})
    await reach_entry(hass, freezer, c)

    assert [d["hvac_mode"] for d in g.of("climate", "set_hvac_mode")] == ["off"]  # outside window
    g.calls.clear()

    await move(hass, freezer, c, at(30, 20, 5))
    assert g.of("climate", "set_temperature") == [
        {"entity_id": "climate.salon", "temperature": 24, "hvac_mode": "cool"}
    ]
    assert hass.states.get("climate.salon").state == "cool"
    g.calls.clear()

    await move(hass, freezer, c, at(30, 23, 5))
    # straight to the next setting: one command with mode and temperature, then the fan
    assert g.of("climate", "set_hvac_mode") == []
    assert g.of("climate", "set_temperature")[0]["temperature"] == 26
    assert g.of("climate", "set_fan_mode") == [{"entity_id": "climate.salon", "fan_mode": "low"}]
    assert c.cycle.failures == []


async def test_nothing_is_sent_when_nothing_changed(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    c.devices.create_device({"name": "Salon AC", "entity": ac, "windows": COOL_HOURS})
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 5))
    g.calls.clear()
    await move(hass, freezer, c, at(30, 20, 20))
    await move(hass, freezer, c, at(30, 21, 40))
    assert g.calls == []


async def test_a_change_made_by_hand_is_not_fought(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    c.devices.create_device({"name": "Salon AC", "entity": ac, "windows": COOL_HOURS})
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 5))
    hass.states.async_set("climate.salon", "off", ac_attrs())  # someone switched it off
    g.calls.clear()
    await move(hass, freezer, c, at(30, 21, 30))
    assert g.calls == []


async def test_a_missed_boundary_is_caught_up(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    c.devices.create_device({"name": "Salon AC", "entity": ac, "windows": COOL_HOURS})
    await reach_entry(hass, freezer, c)
    g.calls.clear()
    await move(hass, freezer, c, at(30, 21, 0))  # the 20:00 boundary was never seen
    assert g.of("climate", "set_temperature")[0]["temperature"] == 24


async def test_the_entry_command_is_always_sent_even_if_the_state_looks_right(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "plug", "off")
    c.devices.create_device({"name": "Plug", "entity": plug, "windows": []})
    await reach_entry(hass, freezer, c)
    assert g.of("switch", "turn_off") == [{"entity_id": "switch.plug"}]


# ----------------------------------------------------------------------- shutters
async def test_shutter_in_place_gets_no_command_and_a_wrong_one_gets_moved(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    in_place = g.add("cover", "kitchen", "open", current_position=100)
    wrong = g.add("cover", "salon", "open", current_position=100)
    for name, ident in (("Kitchen", in_place), ("Salon", wrong)):
        c.devices.create_device(
            {
                "name": name,
                "entity": ident,
                "mode": "always",
                "settings": {"position": 100 if name == "Kitchen" else 40},
            }
        )
    await reach_entry(hass, freezer, c)
    assert g.of("cover", "set_cover_position") == [{"entity_id": "cover.salon", "position": 40}]
    assert hass.states.get("cover.salon").attributes["current_position"] == 40


async def test_open_means_fully_open_even_when_the_shutter_reports_open_at_17_percent(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    parked = g.add("cover", "bedroom", "open", current_position=17)
    c.devices.create_device(
        {"name": "Bedroom", "entity": parked, "mode": "always", "settings": {"state": "open"}}
    )
    await reach_entry(hass, freezer, c)
    assert g.of("cover", "open_cover") == [{"entity_id": "cover.bedroom"}]
    assert hass.states.get("cover.bedroom").attributes["current_position"] == 100


async def test_covers_default_to_the_motion_safety_class(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    cover = g.add("cover", "salon", "open", current_position=100)
    device = c.devices.create_device({"name": "Salon", "entity": cover})
    assert device.safety_class == "motion"
    with pytest.raises(DeviceError):
        c.devices.update_device(device.id, {"safety": {"class": "none", "acks": []}})


# ----------------------------------------------------------------------- other kinds
async def test_fan_percentage_and_media_off_and_script_variables(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    fan = g.add("fan", "ceiling", "off", preset_modes=["breeze"])
    tv = g.add("media_player", "tv", "on")
    script = g.add("script", "close_up", "off")
    c.devices.create_device(
        {"name": "Fan", "entity": fan, "mode": "always", "settings": {"percentage": 33}}
    )
    c.devices.create_device(
        {"name": "TV", "entity": tv, "mode": "always", "settings": {"on": False}}
    )
    c.devices.create_device(
        {"name": "Close", "entity": script, "mode": "always", "settings": {"activate": True}}
    )
    await reach_entry(hass, freezer, c)
    assert g.of("fan", "turn_on") == [{"entity_id": "fan.ceiling", "percentage": 33}]
    assert hass.states.get("media_player.tv").state == "off"
    variables = g.of("script", "turn_on")[0]["variables"]
    assert variables["phase"] == "entry" and variables["cycle_id"] == c.cycle.cycle_id


async def test_a_scene_is_activated_at_entry(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    scene = g.add("scene", "shabbat", "unknown")
    c.devices.create_device(
        {"name": "Scene", "entity": scene, "mode": "always", "settings": {"activate": True}}
    )
    await reach_entry(hass, freezer, c)
    assert g.of("scene", "turn_on") == [{"entity_id": "scene.shabbat"}]


# ----------------------------------------------------------------------- exit / away / skip
async def test_exit_action_runs_when_shabbat_ends(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "plug", "on")
    c.devices.create_device(
        {
            "name": "Plug",
            "entity": plug,
            "mode": "entry_only",
            "entry_behavior": "none",
            "exit_action": "set",
            "exit_settings": {"on": True},
        }
    )
    await reach_entry(hass, freezer, c)
    assert g.calls == []  # entry_behavior none: not touched
    hass.states.async_set("switch.plug", "off")
    hass.states.async_set("binary_sensor.jewish_calendar_test_issur_melacha_in_effect", "off")
    await move(hass, freezer, c, at(31, 17, 29))
    await hass.async_block_till_done(wait_background_tasks=True)
    assert g.of("switch", "turn_on") == [{"entity_id": "switch.plug"}]


async def test_when_away_devices_do_their_away_action_once(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "cool", **ac_attrs())
    tv = g.add("media_player", "tv", "on")
    keep = g.add("switch", "aquarium", "on")
    c.devices.create_device({"name": "AC", "entity": ac, "windows": COOL_HOURS})
    c.devices.create_device({"name": "TV", "entity": tv})
    c.devices.create_device({"name": "Aquarium", "entity": keep, "away_action": "none"})
    await c.async_set_plan(Plan.AWAY)
    await move(hass, freezer, c, at(30, 16, 35))
    assert c.phase is Phase.WAITING_EXIT
    assert hass.states.get("climate.salon").state == "off"
    assert hass.states.get("media_player.tv").state == "off"
    assert hass.states.get("switch.aquarium").state == "on"
    before = len(g.calls)
    await move(hass, freezer, c, at(30, 21, 0))
    assert len(g.calls) == before  # the schedule does not run while away


async def test_skip_for_this_shabbat_only(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "cool", **ac_attrs())
    other = g.add("switch", "heater_fan", "on")
    kept = c.devices.create_device({"name": "AC", "entity": ac, "windows": COOL_HOURS})
    left = c.devices.create_device(
        {"name": "Fan", "entity": other, "windows": [], "skip_behavior": "none"}
    )
    await c.async_set_device_skip(kept.id, True)
    await c.async_set_device_skip(left.id, True)
    assert c.is_device_skipped(kept.id)
    await reach_entry(hass, freezer, c)
    assert hass.states.get("climate.salon").state == "off"  # skip_behavior off
    assert hass.states.get("switch.heater_fan").state == "on"  # skip_behavior none: left alone
    g.calls.clear()
    await move(hass, freezer, c, at(30, 20, 30))
    assert g.calls == []  # skipped devices follow no windows
    with pytest.raises(HomeAssistantError):
        await c.async_set_device_skip(kept.id, False)  # locked once Shabbat started


async def test_a_skip_for_a_deleted_device_disappears(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "plug", "on")
    device = c.devices.create_device({"name": "Plug", "entity": plug})
    await c.async_set_device_skip(device.id, True)
    c.devices.delete_device(device.id)
    assert not c.is_device_skipped(device.id)


# ----------------------------------------------------------------------- safety
async def test_a_heating_device_is_only_ever_switched_off(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    hot_plate = g.add("switch", "hot_plate", "off")
    c.devices.create_device(
        {
            "name": "Hot plate",
            "entity": hot_plate,
            "safety": {"class": "heating", "acks": []},
            "windows": [{"from": "17:00", "to": "19:00", "settings": {"on": True}}],
        }
    )
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 17, 5))
    assert hass.states.get("switch.hot_plate").state == "off"
    assert any(e["event"] == "safety_blocked" for e in c.store.data["log"])
    await move(hass, freezer, c, at(30, 19, 5))
    assert g.of("switch", "turn_off")  # the end of the window still switches off


async def test_heating_may_be_turned_on_only_with_an_explicit_ack(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    hot_plate = g.add("switch", "hot_plate", "off")
    c.devices.create_device(
        {
            "name": "Hot plate",
            "entity": hot_plate,
            "safety": {
                "class": "heating",
                "allow_auto_on": True,
                "max_continuous_on_minutes": 120,
                "acks": [{"by": "admin", "at": "2026-10-29T10:00:00+00:00"}],
            },
            "windows": [{"from": "17:00", "to": "19:00", "settings": {"on": True}}],
        }
    )
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 17, 5))
    assert hass.states.get("switch.hot_plate").state == "on"


async def test_away_always_switches_a_heating_device_off(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    hot_plate = g.add("switch", "hot_plate", "on")
    c.devices.create_device(
        {
            "name": "Hot plate",
            "entity": hot_plate,
            "safety": {"class": "heating", "acks": []},
            "away_action": "none",
        }
    )
    await c.async_set_plan(Plan.AWAY)
    await move(hass, freezer, c, at(30, 16, 35))
    assert hass.states.get("switch.hot_plate").state == "off"


# ----------------------------------------------------------------------- failures, dry run
async def test_a_device_that_does_not_answer_is_retried_and_reported(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "plug", "on")
    g.broken.add("switch.plug")
    c.devices.create_device({"name": "Plug", "entity": plug})
    await reach_entry(hass, freezer, c)
    assert len(g.of("switch", "turn_off")) == 3
    assert c.cycle.failures == ["switch.plug"]


async def test_dry_run_sends_nothing(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer, dry_run=True)
    plug = g.add("switch", "plug", "on")
    c.devices.create_device({"name": "Plug", "entity": plug})
    await reach_entry(hass, freezer, c)
    assert g.calls == []
    assert any(e["event"] == "dry_run_action" for e in c.store.data["log"])


async def test_a_restart_does_not_repeat_commands(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())
    c.devices.create_device({"name": "AC", "entity": ac, "windows": COOL_HOURS})
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 20, 5))
    entry = c.entry
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    g.calls.clear()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert g.calls == []


# ----------------------------------------------------------------------- validation
async def test_unsupported_and_blocked_entities_are_rejected(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    siren = g.add("siren", "alarm", "off")
    with pytest.raises(DeviceError):
        c.devices.create_device({"name": "Siren", "entity": siren})
    with pytest.raises(DeviceError):
        c.devices.create_device({"name": "Ghost", "entity": "no-such-registry-id"})


async def test_settings_are_checked_against_what_the_entity_reports(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    ac = g.add("climate", "salon", "off", **ac_attrs())

    def with_settings(**settings):
        return {
            "name": "AC",
            "entity": ac,
            "windows": [{"from": "20:00", "to": "21:00", "settings": settings}],
        }

    for bad in (
        {"hvac_mode": "dry"},
        {"hvac_mode": "cool", "temperature": 40},
        {"fan_mode": "turbo"},
        {"colour": "red"},
        {"temperature": 24, "target_temp_low": 20},
    ):
        with pytest.raises(DeviceError):
            c.devices.create_device(with_settings(**bad))
    c.devices.create_device(with_settings(hvac_mode="cool", temperature=24))


async def test_stale_edits_are_rejected_and_changing_the_entity_clears_acks(
    hass, jewish_calendar, freezer
):
    from custom_components.shabbat_clock.store import RevisionConflictError

    c, g = await start(hass, jewish_calendar, freezer)
    one = g.add("switch", "one", "off")
    two = g.add("switch", "two", "off")
    device = c.devices.create_device(
        {
            "name": "Plate",
            "entity": one,
            "safety": {
                "class": "heating",
                "allow_auto_on": True,
                "max_continuous_on_minutes": 60,
                "acks": [{"by": "admin"}],
            },
        }
    )
    with pytest.raises(RevisionConflictError):
        c.devices.update_device(device.id, {"name": "x"}, expected_revision=99)
    updated = c.devices.update_device(device.id, {"entity": two}, expected_revision=1)
    assert updated.revision == 2 and updated.safety["acks"] == []
    assert updated.safety["allow_auto_on"] is False


# ----------------------------------------------------------------------- wait until idle
def _idle_plug(g, c, *, power="1500", stable=5, below=10):
    plug = g.add("switch", "washer", "on")
    sensor = g.add("sensor", "washer_power", power)
    c.devices.create_device(
        {
            "name": "Washer",
            "entity": plug,
            "guard": {"idle_entity": sensor, "idle_below": below, "idle_stable_minutes": stable},
        }
    )


async def test_a_busy_device_is_switched_off_only_after_it_stays_idle(
    hass, jewish_calendar, freezer
):
    c, g = await start(hass, jewish_calendar, freezer)
    _idle_plug(g, c)
    await reach_entry(hass, freezer, c)
    assert hass.states.get("switch.washer").state == "on"  # still washing
    assert g.of("switch", "turn_off") == []

    hass.states.async_set("sensor.washer_power", "3")  # a pause in the cycle
    await move(hass, freezer, c, at(30, 16, 38))
    hass.states.async_set("sensor.washer_power", "1200")  # and it starts again
    await move(hass, freezer, c, at(30, 16, 45))
    assert hass.states.get("switch.washer").state == "on"

    hass.states.async_set("sensor.washer_power", "2")  # finished
    await move(hass, freezer, c, at(30, 16, 50))
    assert hass.states.get("switch.washer").state == "on"  # not yet: must stay idle
    await move(hass, freezer, c, at(30, 16, 57))
    assert hass.states.get("switch.washer").state == "off"
    assert len(g.of("switch", "turn_off")) == 1
    assert any(e["event"] == "idle_released" for e in c.store.data["log"])


async def test_an_unreadable_sensor_never_switches_the_device_off(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    _idle_plug(g, c, power="unavailable")
    await reach_entry(hass, freezer, c)
    await move(hass, freezer, c, at(30, 18, 0))
    assert hass.states.get("switch.washer").state == "on"


async def test_a_device_that_is_already_off_needs_no_waiting(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    _idle_plug(g, c)
    hass.states.async_set("switch.washer", "off")
    await reach_entry(hass, freezer, c)
    assert not any(e["event"] == "idle_waiting" for e in c.store.data["log"])


async def test_away_switches_off_without_waiting_for_idle(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    _idle_plug(g, c)
    await c.async_set_plan(Plan.AWAY)
    await move(hass, freezer, c, at(30, 16, 35))
    assert hass.states.get("switch.washer").state == "off"


async def test_idle_guard_needs_a_sensor_and_a_threshold(hass, jewish_calendar, freezer):
    c, g = await start(hass, jewish_calendar, freezer)
    plug = g.add("switch", "washer", "on")
    switch_not_sensor = g.add("switch", "other", "on")
    sensor = g.add("sensor", "washer_power", "0")
    base = {"name": "Washer", "entity": plug}
    with pytest.raises(DeviceError):
        c.devices.create_device(
            {**base, "guard": {"idle_entity": switch_not_sensor, "idle_below": 5}}
        )
    with pytest.raises(DeviceError):
        c.devices.create_device({**base, "guard": {"idle_entity": sensor, "idle_below": 0}})
    fan = g.add("fan", "fan", "on")
    with pytest.raises(DeviceError):
        c.devices.create_device(
            {"name": "Fan", "entity": fan, "guard": {"idle_entity": sensor, "idle_below": 5}}
        )


async def test_discovery_shows_the_device_name_and_flags_noise(hass, jewish_calendar, freezer):
    from homeassistant.const import EntityCategory
    from homeassistant.helpers import device_registry as dr

    c, g = await start(hass, jewish_calendar, freezer)
    maker = dr.async_get(hass).async_get_or_create(
        config_entry_id=g.owner.entry_id, identifiers={("test", "dw")}, name="Dishwasher"
    )
    plug = g.add("switch", "0x1234", "on")  # a technical id, no name of its own
    g.add("switch", "0x1234_child_lock", "off")
    g.add("switch", "named", "off", friendly_name="Kitchen plug")
    g.registry.async_update_entity("switch.0x1234", device_id=maker.id)
    g.registry.async_update_entity(
        "switch.0x1234_child_lock", entity_category=EntityCategory.CONFIG
    )
    g.registry.async_update_entity("switch.named", hidden_by=er.RegistryEntryHider.USER)
    found = {i["entity_id"]: i for i in c.devices.discover()}
    assert found["switch.0x1234"]["name"] == "Dishwasher"
    assert found["switch.0x1234"]["entity"] == plug
    assert found["switch.0x1234_child_lock"]["category"] == "config"
    assert found["switch.named"]["name"] == "Kitchen plug"
    assert found["switch.named"]["hidden"] is True


async def test_power_sensors_are_listed_with_the_ones_on_the_same_device_first(
    hass, jewish_calendar, freezer
):
    from homeassistant.helpers import device_registry as dr

    c, g = await start(hass, jewish_calendar, freezer)
    maker = dr.async_get(hass).async_get_or_create(
        config_entry_id=g.owner.entry_id, identifiers={("test", "p")}, name="Plug"
    )
    plug = g.add("switch", "plug", "on")
    own = g.add("sensor", "plug_power", "0", device_class="power", unit_of_measurement="W")
    g.add("sensor", "other_power", "0", device_class="power")
    g.add("sensor", "temp", "20", device_class="temperature")
    g.registry.async_update_entity("switch.plug", device_id=maker.id)
    g.registry.async_update_entity("sensor.plug_power", device_id=maker.id)
    sensors = c.devices.power_sensors(plug)
    assert [s["entity_id"] for s in sensors] == ["sensor.plug_power", "sensor.other_power"]
    assert sensors[0]["entity"] == own and sensors[0]["same_device"] and sensors[0]["unit"] == "W"
