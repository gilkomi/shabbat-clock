"""Shared base class for Shabbat Clock entities."""

from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity

from .access import async_require
from .const import DOMAIN
from .coordinator import ShabbatCoordinator


class ShabbatEntity(Entity):
    """An entity that mirrors state published by the coordinator."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, coordinator: ShabbatCoordinator, key: str) -> None:
        self.coordinator = coordinator
        self._attr_translation_key = key
        self._attr_unique_id = f"{coordinator.entry.entry_id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, coordinator.entry.entry_id)},
            name="Shabbat Clock",
            entry_type=DeviceEntryType.SERVICE,
        )

    async def _require(self, minimum: str) -> None:
        """Refuse the change unless the user behind it has at least this role."""
        user_id = self._context.user_id if self._context else None
        await async_require(
            self.hass, self.coordinator.store, user_id, minimum, context=self._context
        )

    async def async_added_to_hass(self) -> None:
        """Subscribe to coordinator updates."""
        self.async_on_remove(self.coordinator.async_add_listener(self.async_write_ha_state))
