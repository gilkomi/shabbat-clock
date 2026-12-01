"""Switches: dry-run mode, and two per zone ("enabled" and "active this Shabbat")."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import ShabbatClockConfigEntry
from .access import ROLE_ADMIN, ROLE_MEMBER
from .const import CONF_DRY_RUN
from .coordinator import ShabbatCoordinator
from .entity import ShabbatEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ShabbatClockConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    async_add_entities([DryRunSwitch(coordinator)])

    # Zones come and go while Home Assistant runs, and so do their switches.
    known: dict[str, list[ShabbatEntity]] = {}

    async def _remove(entities: list[ShabbatEntity]) -> None:
        registry = er.async_get(hass)
        for entity in entities:
            entity_id = entity.entity_id
            await entity.async_remove(force_remove=True)
            if entity_id and registry.async_get(entity_id):
                registry.async_remove(entity_id)

    def sync() -> None:
        wanted: dict[str, list[ShabbatEntity]] = {}
        for zone_id in coordinator.engine.zones:
            wanted[f"zone:{zone_id}"] = [
                ZoneEnabledSwitch(coordinator, zone_id),
                ZoneThisShabbatSwitch(coordinator, zone_id),
            ]
        for device_id in coordinator.devices.devices:
            wanted[f"device:{device_id}"] = [
                DeviceEnabledSwitch(coordinator, device_id),
                DeviceThisShabbatSwitch(coordinator, device_id),
            ]
        for key, entities in wanted.items():
            if key not in known:
                known[key] = entities
                async_add_entities(entities)
        for key in [k for k in known if k not in wanted]:
            entry.async_create_background_task(
                hass, _remove(known.pop(key)), f"shabbat_clock_remove_{key}"
            )

    entry.async_on_unload(coordinator.async_add_listener(sync))
    sync()


class DryRunSwitch(ShabbatEntity, SwitchEntity):
    """While on, everything runs and is logged, but no device is operated."""

    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: ShabbatCoordinator) -> None:
        super().__init__(coordinator, "dry_run")

    @property
    def is_on(self) -> bool:
        return bool(self.coordinator.store.settings[CONF_DRY_RUN])

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._set(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._set(False)

    async def _set(self, value: bool) -> None:
        await self._require(ROLE_ADMIN)
        await self.coordinator.async_update_settings({CONF_DRY_RUN: value})
        self.coordinator.store.log("dry_run", value=value)


class _ZoneSwitch(ShabbatEntity, SwitchEntity):
    """Common parts of the two per-zone switches."""

    def __init__(self, coordinator: ShabbatCoordinator, zone_id: str, key: str) -> None:
        super().__init__(coordinator, key)
        self._zone_id = zone_id
        self._attr_unique_id = f"{coordinator.entry.entry_id}_zone_{zone_id}_{key}"
        self._refresh_name()

    def _refresh_name(self) -> None:
        zone = self.coordinator.engine.get_zone(self._zone_id)
        placeholders = {"zone": zone.name if zone else self._zone_id}
        if getattr(self, "_attr_translation_placeholders", None) != placeholders:
            self._attr_translation_placeholders = placeholders
            self.__dict__.pop("name", None)  # Home Assistant caches the translated name

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self.coordinator.async_add_listener(self._on_update))

    def _on_update(self) -> None:
        if self.coordinator.engine.get_zone(self._zone_id) is None:
            return  # being removed
        self._refresh_name()
        self.async_write_ha_state()

    @property
    def available(self) -> bool:
        return self.coordinator.engine.get_zone(self._zone_id) is not None


class ZoneEnabledSwitch(_ZoneSwitch):
    """Permanently enable or disable a zone. A disabled zone is never touched."""

    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: ShabbatCoordinator, zone_id: str) -> None:
        super().__init__(coordinator, zone_id, "zone_enabled")

    @property
    def is_on(self) -> bool:
        zone = self.coordinator.engine.get_zone(self._zone_id)
        return bool(zone and zone.enabled)

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._set(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._set(False)

    async def _set(self, enabled: bool) -> None:
        await self._require(ROLE_ADMIN)
        self.coordinator.engine.update_zone(self._zone_id, {"enabled": enabled})
        await self.coordinator.async_refresh()


class ZoneThisShabbatSwitch(_ZoneSwitch):
    """ "Active this Shabbat": switch off to skip the zone for the coming Shabbat only."""

    def __init__(self, coordinator: ShabbatCoordinator, zone_id: str) -> None:
        super().__init__(coordinator, zone_id, "zone_this_shabbat")

    @property
    def is_on(self) -> bool:
        return not self.coordinator.is_zone_skipped(self._zone_id)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"skip_behavior": self.coordinator.zone_skip_behavior(self._zone_id)}

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._set(False)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._set(True)

    async def _set(self, skipped: bool) -> None:
        await self._require(ROLE_MEMBER)
        user_id = self._context.user_id if self._context else None
        await self.coordinator.async_set_zone_skip(self._zone_id, skipped, by=user_id)


class _DeviceSwitch(ShabbatEntity, SwitchEntity):
    """Common parts of the two per-device switches."""

    def __init__(self, coordinator: ShabbatCoordinator, device_id: str, key: str) -> None:
        super().__init__(coordinator, key)
        self._device_id = device_id
        self._attr_unique_id = f"{coordinator.entry.entry_id}_device_{device_id}_{key}"
        self._refresh_name()

    def _refresh_name(self) -> None:
        device = self.coordinator.devices.get_device(self._device_id)
        placeholders = {"device": device.name if device else self._device_id}
        if getattr(self, "_attr_translation_placeholders", None) != placeholders:
            self._attr_translation_placeholders = placeholders
            self.__dict__.pop("name", None)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self.coordinator.async_add_listener(self._on_update))

    def _on_update(self) -> None:
        if self.coordinator.devices.get_device(self._device_id) is None:
            return  # being removed
        self._refresh_name()
        self.async_write_ha_state()

    @property
    def available(self) -> bool:
        return self.coordinator.devices.get_device(self._device_id) is not None


class DeviceEnabledSwitch(_DeviceSwitch):
    """Permanently enable or disable a device. A disabled device is never touched."""

    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: ShabbatCoordinator, device_id: str) -> None:
        super().__init__(coordinator, device_id, "device_enabled")

    @property
    def is_on(self) -> bool:
        device = self.coordinator.devices.get_device(self._device_id)
        return bool(device and device.enabled)

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._set(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._set(False)

    async def _set(self, enabled: bool) -> None:
        await self._require(ROLE_ADMIN)
        self.coordinator.devices.update_device(self._device_id, {"enabled": enabled})
        await self.coordinator.async_refresh()


class DeviceThisShabbatSwitch(_DeviceSwitch):
    """ "Active this Shabbat": switch off to skip the device for the coming Shabbat only."""

    def __init__(self, coordinator: ShabbatCoordinator, device_id: str) -> None:
        super().__init__(coordinator, device_id, "device_this_shabbat")

    @property
    def is_on(self) -> bool:
        return not self.coordinator.is_device_skipped(self._device_id)

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._set(False)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._set(True)

    async def _set(self, skipped: bool) -> None:
        await self._require(ROLE_MEMBER)
        user_id = self._context.user_id if self._context else None
        await self.coordinator.async_set_device_skip(self._device_id, skipped, by=user_id)
