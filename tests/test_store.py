"""Store: defaults, migration, revisions and the ring-buffer log."""

from __future__ import annotations

import pytest
from homeassistant.core import HomeAssistant

from custom_components.shabbat_clock.const import DEFAULT_SETTINGS, LOG_MAX_ENTRIES, STORAGE_KEY
from custom_components.shabbat_clock.store import RevisionConflictError, ShabbatStore


async def test_fresh_store_has_all_defaults(hass: HomeAssistant) -> None:
    store = ShabbatStore(hass, "e1")
    await store.async_load()
    assert store.settings == DEFAULT_SETTINGS
    for key in ("phones", "zones", "devices", "room_zone", "light_override", "users", "log"):
        assert key in store.data
    assert store.data["users"]["default_role"] == "viewer"


async def test_older_minor_version_is_migrated(hass: HomeAssistant, hass_storage) -> None:
    key = f"{STORAGE_KEY}.e2"
    hass_storage[key] = {
        "version": 1,
        "minor_version": 1,
        "key": key,
        "data": {"settings": {"ask_hours_before": 5}, "phones": [{"id": "gil"}], "cycle": None},
    }
    store = ShabbatStore(hass, "e2")
    await store.async_load()
    # old data survives ...
    assert store.settings["ask_hours_before"] == 5
    assert store.data["phones"] == [{"id": "gil"}]
    # ... and everything minor 2 introduced is filled in
    assert store.data["zones"] == {}
    assert store.data["users"]["default_role"] == "viewer"
    assert store.settings_revision == 1


async def test_unknown_stored_keys_are_kept(hass: HomeAssistant, hass_storage) -> None:
    key = f"{STORAGE_KEY}.e3"
    hass_storage[key] = {
        "version": 1,
        "minor_version": 2,
        "key": key,
        "data": {"settings": {"made_up": 1}, "future_field": "x"},
    }
    store = ShabbatStore(hass, "e3")
    await store.async_load()
    assert store.data["future_field"] == "x"


async def test_settings_revision_locking(hass: HomeAssistant) -> None:
    store = ShabbatStore(hass, "e4")
    await store.async_load()
    assert store.settings_revision == 1
    assert store.update_settings({"ask_hours_before": 4}, expected_revision=1) == 2
    with pytest.raises(RevisionConflictError):
        store.update_settings({"ask_hours_before": 6}, expected_revision=1)
    assert store.settings["ask_hours_before"] == 4
    # no expected revision means "last write wins"
    assert store.update_settings({"ask_hours_before": 6}) == 3


async def test_unknown_setting_is_rejected(hass: HomeAssistant) -> None:
    store = ShabbatStore(hass, "e5")
    await store.async_load()
    with pytest.raises(ValueError):
        store.update_settings({"nope": 1})
    assert store.settings_revision == 1


async def test_log_is_a_ring_buffer(hass: HomeAssistant) -> None:
    store = ShabbatStore(hass, "e6")
    await store.async_load()
    for index in range(LOG_MAX_ENTRIES + 25):
        store.log("tick", n=index)
    assert len(store.data["log"]) == LOG_MAX_ENTRIES
    assert store.data["log"][-1]["n"] == LOG_MAX_ENTRIES + 24
    assert store.data["log"][0]["n"] == 25
    assert len(store.recent_log(10)) == 10


async def test_save_and_reload_roundtrip(hass: HomeAssistant, hass_storage) -> None:
    store = ShabbatStore(hass, "e7")
    await store.async_load()
    store.update_settings({"ask_hours_before": 8})
    store.data["phones"] = [{"id": "gil"}]
    await store.async_save_now()

    again = ShabbatStore(hass, "e7")
    await again.async_load()
    assert again.settings["ask_hours_before"] == 8
    assert again.data["phones"] == [{"id": "gil"}]
    assert again.settings_revision == 2
