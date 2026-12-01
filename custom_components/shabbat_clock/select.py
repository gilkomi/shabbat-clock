"""Select: the household's plan for the coming Shabbat."""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import ShabbatClockConfigEntry
from .access import ROLE_MEMBER
from .cycle import Plan, PlanSource
from .entity import ShabbatEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ShabbatClockConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    async_add_entities([PlanSelect(entry.runtime_data)])


class PlanSelect(ShabbatEntity, SelectEntity):
    """unknown / home / away. Locked once Shabbat has started."""

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "plan")
        self._attr_options = [plan.value for plan in Plan]

    @property
    def current_option(self) -> str:
        return self.coordinator.plan.value

    async def async_select_option(self, option: str) -> None:
        await self._require(ROLE_MEMBER)
        user_id = self._context.user_id if self._context else None
        await self.coordinator.async_set_plan(Plan(option), source=PlanSource.MANUAL, by=user_id)
