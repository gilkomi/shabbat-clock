"""Numbers: the timing settings, editable from any dashboard (spec section 11).

They are views of the stored settings: a write goes through the same validated path the
settings page uses, so there is a single source of truth.
"""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.components.number import NumberEntity, NumberEntityDescription, NumberMode
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import ShabbatClockConfigEntry
from .access import ROLE_ADMIN
from .const import (
    CONF_ASK_HOURS_BEFORE,
    CONF_CHECKLIST_MINUTES_BEFORE,
    CONF_ENTRY_OFFSET_MIN,
    CONF_EXIT_OFFSET_MIN,
)
from .coordinator import ShabbatCoordinator
from .entity import ShabbatEntity


@dataclass(frozen=True, kw_only=True)
class ShabbatNumberDescription(NumberEntityDescription):
    """A number backed by one setting."""

    setting: str


NUMBERS: tuple[ShabbatNumberDescription, ...] = (
    ShabbatNumberDescription(
        key="ask_hours_before",
        setting=CONF_ASK_HOURS_BEFORE,
        native_min_value=1,
        native_max_value=24,
        native_step=0.5,
        native_unit_of_measurement=UnitOfTime.HOURS,
    ),
    ShabbatNumberDescription(
        key="checklist_minutes_before",
        setting=CONF_CHECKLIST_MINUTES_BEFORE,
        native_min_value=5,
        native_max_value=180,
        native_step=5,
        native_unit_of_measurement=UnitOfTime.MINUTES,
    ),
    ShabbatNumberDescription(
        key="entry_offset",
        setting=CONF_ENTRY_OFFSET_MIN,
        native_min_value=-60,
        native_max_value=60,
        native_step=1,
        native_unit_of_measurement=UnitOfTime.MINUTES,
    ),
    ShabbatNumberDescription(
        key="exit_offset",
        setting=CONF_EXIT_OFFSET_MIN,
        native_min_value=-60,
        native_max_value=120,
        native_step=1,
        native_unit_of_measurement=UnitOfTime.MINUTES,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ShabbatClockConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    async_add_entities(SettingNumber(coordinator, description) for description in NUMBERS)


class SettingNumber(ShabbatEntity, NumberEntity):
    """One timing setting."""

    entity_description: ShabbatNumberDescription
    _attr_entity_category = EntityCategory.CONFIG
    _attr_mode = NumberMode.BOX

    def __init__(
        self, coordinator: ShabbatCoordinator, description: ShabbatNumberDescription
    ) -> None:
        super().__init__(coordinator, description.key)
        self.entity_description = description

    @property
    def native_value(self) -> float:
        return float(self.coordinator.store.settings[self.entity_description.setting])

    async def async_set_native_value(self, value: float) -> None:
        await self._require(ROLE_ADMIN)
        stored = int(value) if float(value).is_integer() and self.native_step == 1 else value
        await self.coordinator.async_update_settings({self.entity_description.setting: stored})
