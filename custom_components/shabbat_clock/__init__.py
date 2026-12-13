"""Shabbat Clock: Shabbat and Yom Tov automation for Home Assistant."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant

from .const import DOMAIN
from .coordinator import ShabbatCoordinator
from .melody_api import async_register_music, async_register_music_commands
from .panels import async_register_panels, async_remove_panels
from .services import async_register_services, async_unregister_services
from .store import ShabbatStore
from .websocket_api import async_register_commands

_LOGGER = logging.getLogger(__name__)

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.SENSOR,
    Platform.SWITCH,
    Platform.TODO,
]

type ShabbatClockConfigEntry = ConfigEntry[ShabbatCoordinator]


def _apply_initial_data(store: ShabbatStore, data: dict[str, Any]) -> None:
    """Seed a fresh store from what the config flow collected (first setup only)."""
    if store.data.get("initialized"):
        return
    initial = data.get("initial", {})
    if initial.get("settings"):
        store.update_settings(initial["settings"])
    if initial.get("phones"):
        store.data["phones"] = initial["phones"]
    store.data["initialized"] = True
    store.log("initialized", phones=len(store.data["phones"]))
    store.schedule_save()


async def async_setup_entry(hass: HomeAssistant, entry: ShabbatClockConfigEntry) -> bool:
    """Set up Shabbat Clock from a config entry."""
    store = ShabbatStore(hass, entry.entry_id)
    await store.async_load()
    _apply_initial_data(store, entry.data)

    coordinator = ShabbatCoordinator(hass, entry, store)
    entry.runtime_data = coordinator

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await coordinator.async_start()
    async_register_services(hass)
    async_register_commands(hass)
    async_register_music_commands(hass)
    await async_register_music(hass)
    coordinator.panel_paths = await async_register_panels(hass, store.settings)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ShabbatClockConfigEntry) -> bool:
    """Unload a config entry: stop every timer and flush the store."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        coordinator = entry.runtime_data
        async_remove_panels(hass, coordinator.panel_paths, hass.data.get(f"{DOMAIN}_module_url"))
        coordinator.async_stop()
        await coordinator.store.async_save_now()
        if not any(
            e is not entry and hasattr(e, "runtime_data")
            for e in hass.config_entries.async_entries(DOMAIN)
        ):
            async_unregister_services(hass)
    return unloaded
