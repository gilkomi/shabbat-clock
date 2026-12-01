"""Zones, rooms and light assignment (pure logic)."""

from __future__ import annotations

import pytest

from custom_components.shabbat_clock.zones import (
    RoomInUseError,
    Zone,
    ZoneError,
    assign_room,
    make_zone_id,
    normalize_zone_fields,
    remove_zone,
    set_zone_rooms,
    zone_for_light,
)

ZONES = ["main", "reading", "wc"]


def test_zone_dial_and_desired_state() -> None:
    zone = Zone(id="main", name="Main", on_ranges=[{"from": "09:00", "to": "01:00"}])
    assert zone.desired_at(9 * 60)
    assert zone.desired_at(0)
    assert not zone.desired_at(3 * 60)
    assert zone.desired_at(16 * 60 + 35)


def test_always_on_ignores_the_dial() -> None:
    zone = Zone(id="wc", name="WC", mode="always_on", on_ranges=[])
    assert all(zone.desired_at(minute) for minute in range(0, 1440, 15))


def test_zone_roundtrip() -> None:
    zone = Zone(
        id="main", name="Main", exit_action="off", on_ranges=[{"from": "20:00", "to": "23:00"}]
    )
    assert Zone.from_dict(zone.to_dict()) == zone


def test_normalize_fields_rounds_and_merges() -> None:
    fields = normalize_zone_fields(
        {
            "name": "  Main  ",
            "on_ranges": [{"from": "20:00", "to": "22:00"}, {"from": "22:00", "to": "23:07"}],
        }
    )
    assert fields["name"] == "Main"
    assert fields["on_ranges"] == [{"from": "20:00", "to": "23:00"}]
    assert fields["mode"] == "schedule" and fields["entry_behavior"] == "follow_dial"


@pytest.mark.parametrize(
    "bad",
    [
        {"name": ""},
        {"name": "   "},
        {"name": "x" * 61},
        {"name": "a", "mode": "sometimes"},
        {"name": "a", "entry_behavior": "maybe"},
        {"name": "a", "exit_action": "explode"},
        {"name": "a", "skip_behavior": "x"},
        {"name": "a", "on_ranges": [{"from": "25:00", "to": "01:00"}]},
        {"name": "a", "on_ranges": [{"from": "09:00"}]},
    ],
)
def test_invalid_fields_are_rejected(bad) -> None:
    with pytest.raises(ZoneError):
        normalize_zone_fields(bad)


def test_zone_ids_are_unique_and_stable() -> None:
    assert make_zone_id("Main House", []) == "main_house"
    assert make_zone_id("Main House", ["main_house"]) == "main_house_2"
    assert make_zone_id("Main House", ["main_house", "main_house_2"]) == "main_house_3"
    assert make_zone_id("שירותים", []) == "shyrvtym"  # Hebrew is transliterated


def test_a_room_is_in_one_zone_only() -> None:
    mapping = assign_room({}, "living", "main")
    mapping = assign_room(mapping, "living", "reading")  # a move, not a copy
    assert mapping == {"living": "reading"}
    assert assign_room(mapping, "living", None) == {}


def test_set_zone_rooms_rejects_stealing_a_room() -> None:
    mapping = {"living": "main", "kitchen": "main"}
    with pytest.raises(RoomInUseError) as err:
        set_zone_rooms(mapping, "reading", ["living"])
    assert err.value.zone_id == "main"
    assert mapping == {"living": "main", "kitchen": "main"}  # untouched


def test_set_zone_rooms_can_move_explicitly_and_replaces_the_list() -> None:
    mapping = {"living": "main", "kitchen": "main"}
    assert set_zone_rooms(mapping, "reading", ["living"], allow_move=True) == {
        "living": "reading",
        "kitchen": "main",
    }
    # replacing the room list of a zone releases rooms it no longer lists
    assert set_zone_rooms(mapping, "main", ["kitchen"]) == {"kitchen": "main"}


def test_light_follows_its_room() -> None:
    rooms = {"living": "main"}
    assert zone_for_light("l1", "living", rooms, {}, ZONES) == "main"


def test_light_without_a_room_has_no_zone() -> None:
    assert zone_for_light("l1", None, {"living": "main"}, {}, ZONES) is None
    assert zone_for_light("l1", "garage", {"living": "main"}, {}, ZONES) is None


def test_override_moves_a_single_light() -> None:
    rooms = {"living": "main"}
    overrides = {"reading_lamp": "reading"}
    assert zone_for_light("reading_lamp", "living", rooms, overrides, ZONES) == "reading"
    assert zone_for_light("ceiling", "living", rooms, overrides, ZONES) == "main"


def test_override_none_means_unmanaged() -> None:
    assert zone_for_light("l1", "living", {"living": "main"}, {"l1": None}, ZONES) is None


def test_override_to_a_deleted_zone_falls_back_to_the_room() -> None:
    assert zone_for_light("l1", "living", {"living": "main"}, {"l1": "gone"}, ZONES) == "main"


def test_a_room_pointing_at_a_deleted_zone_is_unmanaged() -> None:
    assert zone_for_light("l1", "living", {"living": "gone"}, {}, ZONES) is None


def test_removing_a_zone_releases_rooms_and_overrides() -> None:
    rooms, overrides = remove_zone(
        {"living": "main", "kitchen": "reading"},
        {"lamp": "main", "other": "reading", "off": None},
        "main",
    )
    assert rooms == {"kitchen": "reading"}
    assert overrides == {"other": "reading", "off": None}


def test_ids_from_hebrew_names_are_readable_and_unique():
    from custom_components.shabbat_clock.zones import make_zone_id

    assert make_zone_id("מרפסת", []) == "mrpst"
    assert make_zone_id("מרפסת", ["mrpst"]) == "mrpst_2"
    assert make_zone_id("!!!", []) == "zone"
    assert make_zone_id("Main House", []) == "main_house"
