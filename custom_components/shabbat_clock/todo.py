"""The shared pre-Shabbat checklist, as a native Home Assistant to-do list.

Because it is one list in one place, there is nothing to "sync" between phones: when one
person ticks an item, everyone sees it. The notification on the phones is refreshed from
the same list while the checklist phase is on. It can also be edited from the standard
to-do card or the Home Assistant app, with no custom UI.
"""

from __future__ import annotations

import uuid
from typing import Any

from homeassistant.components.todo import (
    TodoItem,
    TodoItemStatus,
    TodoListEntity,
    TodoListEntityFeature,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import ShabbatClockConfigEntry
from .access import ROLE_ADMIN, ROLE_MEMBER
from .coordinator import ShabbatCoordinator
from .entity import ShabbatEntity
from .messages import async_get_messages


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ShabbatClockConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    await _seed_default_items(hass, coordinator)
    async_add_entities([ChecklistEntity(coordinator)])


async def _seed_default_items(hass: HomeAssistant, coordinator: ShabbatCoordinator) -> None:
    """Create a starter list, once, in the language Home Assistant is using right now.

    From then on the items belong to the user and are never translated or replaced.
    """
    checklist = coordinator.store.data["checklist"]
    if checklist.get("seeded"):
        return
    messages = await async_get_messages(hass, hass.config.language)
    checklist["items"] = [
        {"uid": uuid.uuid4().hex, "summary": text, "status": TodoItemStatus.NEEDS_ACTION.value}
        for text in messages.get("default_checklist", [])
    ]
    checklist["seeded"] = True
    coordinator.store.schedule_save()


class ChecklistEntity(ShabbatEntity, TodoListEntity):
    """The checklist."""

    _attr_supported_features = (
        TodoListEntityFeature.CREATE_TODO_ITEM
        | TodoListEntityFeature.DELETE_TODO_ITEM
        | TodoListEntityFeature.UPDATE_TODO_ITEM
        | TodoListEntityFeature.MOVE_TODO_ITEM
    )

    def __init__(self, coordinator: ShabbatCoordinator) -> None:
        super().__init__(coordinator, "checklist")
        self._refresh_items()

    # The coordinator publishes after a reset; keep the entity's view in step with the store.
    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self.coordinator.async_add_listener(self._on_coordinator_update))

    def _on_coordinator_update(self) -> None:
        self._refresh_items()
        self.async_write_ha_state()

    @property
    def _items(self) -> list[dict[str, Any]]:
        return self.coordinator.store.data["checklist"]["items"]

    def _refresh_items(self) -> None:
        self._attr_todo_items = [
            TodoItem(summary=i["summary"], uid=i["uid"], status=TodoItemStatus(i["status"]))
            for i in self._items
        ]

    async def _changed(self) -> None:
        self.coordinator.store.schedule_save()
        self._refresh_items()
        self.async_write_ha_state()
        await self.coordinator.async_checklist_changed()

    def _find(self, uid: str | None) -> dict[str, Any]:
        for item in self._items:
            if item["uid"] == uid:
                return item
        raise ServiceValidationError(f"Unknown checklist item: {uid}")

    async def async_create_todo_item(self, item: TodoItem) -> None:
        await self._require(ROLE_MEMBER)
        self._items.append(
            {
                "uid": uuid.uuid4().hex,
                "summary": item.summary or "",
                "status": TodoItemStatus(item.status or TodoItemStatus.NEEDS_ACTION).value,
            }
        )
        await self._changed()

    async def async_update_todo_item(self, item: TodoItem) -> None:
        await self._require(ROLE_MEMBER)
        stored = self._find(item.uid)
        if item.summary is not None:
            stored["summary"] = item.summary
        if item.status is not None:
            stored["status"] = TodoItemStatus(item.status).value
        await self._changed()

    async def async_delete_todo_items(self, uids: list[str]) -> None:
        await self._require(ROLE_ADMIN)
        self.coordinator.store.data["checklist"]["items"] = [
            i for i in self._items if i["uid"] not in set(uids)
        ]
        await self._changed()

    async def async_move_todo_item(self, uid: str, previous_uid: str | None = None) -> None:
        await self._require(ROLE_ADMIN)
        moving = self._find(uid)
        rest = [i for i in self._items if i["uid"] != uid]
        if previous_uid is None:
            position = 0
        else:
            position = next((n for n, i in enumerate(rest) if i["uid"] == previous_uid), -1) + 1
        rest.insert(position, moving)
        self.coordinator.store.data["checklist"]["items"] = rest
        await self._changed()
