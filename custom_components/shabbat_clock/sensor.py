"""Sensors: current phase and the next entry / exit."""

from __future__ import annotations

from datetime import datetime

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import ShabbatClockConfigEntry
from .cycle import Phase
from .entity import ShabbatEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ShabbatClockConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    async_add_entities(
        [PhaseSensor(coordinator), NextEntrySensor(coordinator), NextExitSensor(coordinator)]
    )


class PhaseSensor(ShabbatEntity, SensorEntity):
    """Where we are in the Shabbat cycle."""

    _attr_device_class = SensorDeviceClass.ENUM

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "phase")
        self._attr_options = [phase.value for phase in Phase]

    @property
    def native_value(self) -> str:
        return self.coordinator.phase.value


class NextEntrySensor(ShabbatEntity, SensorEntity):
    """When the next Shabbat / holiday begins (offsets included)."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "next_entry")

    @property
    def native_value(self) -> datetime | None:
        return self.coordinator.next_entry


class NextExitSensor(ShabbatEntity, SensorEntity):
    """When the next Shabbat / holiday ends (offsets included)."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "next_exit")

    @property
    def native_value(self) -> datetime | None:
        return self.coordinator.next_exit
