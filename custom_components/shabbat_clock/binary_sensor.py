"""Binary sensors: Shabbat active, and three-valued household presence."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import ShabbatClockConfigEntry
from .cycle import Phase
from .entity import ShabbatEntity
from .presence import Household


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ShabbatClockConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    async_add_entities([ActiveSensor(coordinator), AnyoneHomeSensor(coordinator)])


class ActiveSensor(ShabbatEntity, BinarySensorEntity):
    """On while Shabbat or a holiday is in effect and the household is home."""

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "active")

    @property
    def is_on(self) -> bool:
        return self.coordinator.phase is Phase.ACTIVE

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        cycle = self.coordinator.cycle
        return {
            "cycle_id": cycle.cycle_id if cycle else None,
            "plan": self.coordinator.plan.value,
        }


class AnyoneHomeSensor(ShabbatEntity, BinarySensorEntity):
    """Presence of the household: on / off / unknown. Unknown is never treated as away."""

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "anyone_home")

    @property
    def is_on(self) -> bool | None:
        household = self.coordinator.household
        if household is Household.HOME:
            return True
        if household is Household.AWAY:
            return False
        return None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "phones": {pid: value.value for pid, value in self.coordinator.phone_presence.items()}
        }
