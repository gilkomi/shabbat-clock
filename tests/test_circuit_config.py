"""Zone configuration against real registries: rooms, lights, overrides, revisions."""

from __future__ import annotations

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.shabbat_clock.actuator import Actuator
from custom_components.shabbat_clock.circuit_engine import UNASSIGNED, CircuitEngine
from custom_components.shabbat_clock.store import RevisionConflictError, ShabbatStore
from custom_components.shabbat_clock.zones import RoomInUseError, ZoneError


async def make_engine(hass: HomeAssistant) -> CircuitEngine:
    store = ShabbatStore(hass, "cfg")
    await store.async_load()
    return CircuitEngine(hass, store, Actuator(hass, store, verify_delay=0))


def build_house(hass: HomeAssistant) -> dict:
    """A living room, a hall (area given through a device) and a bulb with no room."""
    areas = ar.async_get(hass)
    living = areas.async_create("Living Room")
    hall = areas.async_create("Hall")
    registry = er.async_get(hass)
    entry = MockConfigEntry(domain="test")
    entry.add_to_hass(hass)
    devices = dr.async_get(hass)
    device = devices.async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={("test", "dev")}
    )
    devices.async_update_device(device.id, area_id=hall.id)

    def light(name: str, **kwargs):
        return registry.async_get_or_create(
            "light", "test", name, suggested_object_id=name, config_entry=entry, **kwargs
        )

    return {
        "living": living,
        "hall": hall,
        "big": light("big", original_name="Big"),
        "small": light("small", original_name="Small"),
        "entry_light": light("entry_light"),
        "hall_light": light("hall_light", device_id=device.id),
        "loose": light("loose"),
    }


async def test_light_rooms_come_from_the_entity_then_the_device(hass: HomeAssistant) -> None:
    house = build_house(hass)
    registry = er.async_get(hass)
    for name in ("big", "small", "entry_light"):
        registry.async_update_entity(house[name].entity_id, area_id=house["living"].id)
    engine = await make_engine(hass)
    by_id = {light.entity_id: light for light in engine.all_lights()}
    assert by_id["light.big"].area_id == house["living"].id
    assert by_id["light.hall_light"].area_id == house["hall"].id  # inherited from the device
    assert by_id["light.loose"].area_id is None
    assert by_id["light.big"].name == "Big"


async def test_disabled_lights_are_ignored(hass: HomeAssistant) -> None:
    house = build_house(hass)
    er.async_get(hass).async_update_entity(
        house["loose"].entity_id, disabled_by=er.RegistryEntryDisabler.USER
    )
    engine = await make_engine(hass)
    assert "light.loose" not in [light.entity_id for light in engine.all_lights()]


async def test_zone_lights_follow_rooms_and_overrides(hass: HomeAssistant) -> None:
    house = build_house(hass)
    registry = er.async_get(hass)
    for name in ("big", "small", "entry_light"):
        registry.async_update_entity(house[name].entity_id, area_id=house["living"].id)
    engine = await make_engine(hass)

    main = engine.create_zone({"name": "Main"}, rooms=[house["living"].id, house["hall"].id])
    reading = engine.create_zone({"name": "Reading"})
    engine.set_light_override(house["small"].id, reading.id)

    grouped = {
        zid: sorted(light.entity_id for light in lights)
        for zid, lights in engine.lights_by_zone().items()
    }
    assert grouped[main.id] == ["light.big", "light.entry_light", "light.hall_light"]
    assert grouped[reading.id] == ["light.small"]
    assert [light.entity_id for light in engine.unassigned_lights()] == ["light.loose"]

    # an override of "no zone" removes a light from management without touching its room
    engine.set_light_override(house["big"].id, None)
    assert "light.big" not in [light.entity_id for light in engine.lights_by_zone()[main.id]]
    engine.set_light_override(house["big"].id, UNASSIGNED)
    assert "light.big" in [light.entity_id for light in engine.lights_by_zone()[main.id]]


async def test_a_new_light_in_a_room_joins_the_zone_by_itself(hass: HomeAssistant) -> None:
    house = build_house(hass)
    engine = await make_engine(hass)
    main = engine.create_zone({"name": "Main"}, rooms=[house["living"].id])
    assert engine.lights_by_zone()[main.id] == []
    er.async_get(hass).async_update_entity(house["loose"].entity_id, area_id=house["living"].id)
    assert [light.entity_id for light in engine.lights_by_zone()[main.id]] == ["light.loose"]


async def test_a_room_cannot_belong_to_two_zones(hass: HomeAssistant) -> None:
    house = build_house(hass)
    engine = await make_engine(hass)
    main = engine.create_zone({"name": "Main"}, rooms=[house["living"].id])
    with pytest.raises(RoomInUseError):
        engine.create_zone({"name": "Other"}, rooms=[house["living"].id])
    assert engine.room_zone == {house["living"].id: main.id}
    assert len(engine.zones) == 1  # the failed create left nothing behind


async def test_assign_room_moves_instead_of_copying(hass: HomeAssistant) -> None:
    house = build_house(hass)
    engine = await make_engine(hass)
    a = engine.create_zone({"name": "A"}, rooms=[house["living"].id])
    b = engine.create_zone({"name": "B"})
    engine.assign_room(house["living"].id, b.id)
    assert engine.rooms_of(a.id) == []
    assert engine.rooms_of(b.id) == [house["living"].id]
    engine.assign_room(house["living"].id, None)
    assert engine.room_zone == {}
    with pytest.raises(ZoneError):
        engine.assign_room(house["living"].id, "nope")


async def test_update_zone_checks_the_revision(hass: HomeAssistant) -> None:
    engine = await make_engine(hass)
    zone = engine.create_zone({"name": "Main", "on_ranges": [{"from": "09:00", "to": "01:00"}]})
    assert zone.revision == 1
    updated = engine.update_zone(zone.id, {"name": "Main house"}, expected_revision=1)
    assert updated.revision == 2 and updated.name == "Main house"
    assert updated.on_ranges == [{"from": "09:00", "to": "01:00"}]  # untouched fields kept
    with pytest.raises(RevisionConflictError):
        engine.update_zone(zone.id, {"name": "Stale"}, expected_revision=1)
    assert engine.get_zone(zone.id).name == "Main house"


async def test_invalid_update_changes_nothing(hass: HomeAssistant) -> None:
    engine = await make_engine(hass)
    zone = engine.create_zone({"name": "Main"})
    with pytest.raises(ZoneError):
        engine.update_zone(zone.id, {"mode": "sometimes"})
    assert engine.get_zone(zone.id).revision == 1


async def test_deleting_a_zone_releases_its_rooms_and_overrides(hass: HomeAssistant) -> None:
    house = build_house(hass)
    registry = er.async_get(hass)
    registry.async_update_entity(house["small"].entity_id, area_id=house["living"].id)
    engine = await make_engine(hass)
    main = engine.create_zone({"name": "Main"}, rooms=[house["living"].id])
    reading = engine.create_zone({"name": "Reading"})
    engine.set_light_override(house["small"].id, reading.id)

    engine.delete_zone(reading.id)
    # the lamp is back with its room
    assert [light.entity_id for light in engine.lights_by_zone()[main.id]] == ["light.small"]
    engine.delete_zone(main.id)
    assert engine.room_zone == {} and engine.light_override == {}
    assert "light.small" in [light.entity_id for light in engine.unassigned_lights()]


async def test_rooms_that_no_longer_exist_are_reported(hass: HomeAssistant) -> None:
    house = build_house(hass)
    engine = await make_engine(hass)
    engine.create_zone({"name": "Main"}, rooms=[house["living"].id, house["hall"].id])
    ar.async_get(hass).async_delete(house["hall"].id)
    assert engine.stale_rooms() == [house["hall"].id]


async def test_changes_notify_listeners(hass: HomeAssistant) -> None:
    engine = await make_engine(hass)
    seen: list[int] = []
    engine.set_change_callback(lambda: seen.append(1))
    zone = engine.create_zone({"name": "Main"})
    engine.update_zone(zone.id, {"enabled": False})
    engine.delete_zone(zone.id)
    assert len(seen) == 3
