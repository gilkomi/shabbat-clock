"""The melody at entry and exit: any media player, offsets before/after, never twice."""

from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.core import HomeAssistant, ServiceCall

from custom_components.shabbat_clock.melody import clean_name, validate_melody_settings

from .conftest import at_helper as at
from .test_circuit_engine import go, move

SETTINGS = {
    "melody_players": ["media_player.kitchen", "media_player.tv"],
    "melody_entry_enabled": True,
    "melody_entry_offset_min": -10,
    "melody_exit_enabled": True,
    "melody_exit_offset_min": 5,
    "melody_exit_file": "my song.mp3",
    "melody_volume": 40,
}


def record(hass: HomeAssistant) -> list[tuple[str, dict]]:
    calls: list[tuple[str, dict]] = []

    async def run_play(call: ServiceCall) -> None:
        calls.append(("play_media", dict(call.data)))

    async def run_volume(call: ServiceCall) -> None:
        calls.append(("volume_set", dict(call.data)))

    hass.services.async_register("media_player", "play_media", run_play)
    hass.services.async_register("media_player", "volume_set", run_volume)
    for entity in ("media_player.kitchen", "media_player.tv"):
        hass.states.async_set(entity, "idle")
    return calls


async def test_entry_melody_plays_before_entry_on_every_chosen_device_and_only_once(
    hass, jewish_calendar, freezer
):
    hass.config.internal_url = "http://ha.local:8123"
    calls = record(hass)
    c = await go(hass, jewish_calendar, freezer, at(30, 14), **SETTINGS)
    entry = c.cycle.entry_at
    await move(hass, freezer, c, entry - timedelta(minutes=11))
    assert calls == []
    await move(hass, freezer, c, entry - timedelta(minutes=9))
    plays = [d for kind, d in calls if kind == "play_media"]
    assert [d["entity_id"] for d in plays] == ["media_player.kitchen", "media_player.tv"]
    assert plays[0]["media_content_id"] == (
        "http://ha.local:8123/shabbat_clock_default_music/default.wav"
    )
    assert [d["volume_level"] for k, d in calls if k == "volume_set"] == [0.4, 0.4]
    calls.clear()
    await move(hass, freezer, c, entry + timedelta(minutes=5))
    assert calls == []  # not twice


async def test_exit_melody_plays_after_the_cycle_is_over_with_the_chosen_file(
    hass, jewish_calendar, freezer
):
    hass.config.internal_url = "http://ha.local:8123"
    calls = record(hass)
    c = await go(hass, jewish_calendar, freezer, at(30, 14), **SETTINGS)
    exit_at = c.cycle.exit_at
    await move(hass, freezer, c, exit_at - timedelta(minutes=1))
    await move(hass, freezer, c, exit_at + timedelta(minutes=1))
    calls.clear()
    await move(hass, freezer, c, exit_at + timedelta(minutes=6))
    plays = [d for kind, d in calls if kind == "play_media"]
    assert len(plays) == 2
    assert plays[0]["media_content_id"].endswith("/shabbat_clock_music/my song.mp3")


async def test_a_melody_that_is_long_overdue_is_dropped(hass, jewish_calendar, freezer):
    hass.config.internal_url = "http://ha.local:8123"
    calls = record(hass)
    c = await go(hass, jewish_calendar, freezer, at(30, 14), **SETTINGS)
    entry = c.cycle.entry_at
    await move(hass, freezer, c, entry + timedelta(minutes=30))
    assert calls == []


def test_settings_are_checked():
    validate_melody_settings({"melody_entry_offset_min": 30, "melody_volume": 100})
    for bad in (
        {"melody_entry_offset_min": 500},
        {"melody_entry_offset_min": 1.5},
        {"melody_volume": 101},
        {"melody_players": ["light.kitchen"]},
        {"melody_entry_enabled": "yes"},
        {"melody_exit_file": "x.exe"},
    ):
        with pytest.raises(ValueError):
            validate_melody_settings(dict(bad))


def test_file_names_are_made_safe():
    assert clean_name("../../etc/passwd.mp3") == "passwd.mp3"
    assert clean_name("שיר שבת.MP3") == "שיר שבת.mp3"
    with pytest.raises(ValueError):
        clean_name("a.sh")
