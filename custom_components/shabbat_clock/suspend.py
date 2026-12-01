"""Pausing chosen automations while Shabbat is in effect (spec section 9.5).

Some automations get in the way of Shabbat (for example one that mirrors two light
switches). The user lists them; we turn them off at entry and turn them back on at exit.

Two promises keep this safe:

* we remember **only what we turned off**, so an automation that was already off stays
  off, and an automation the user turned on by hand is never turned off again;
* a restart in the middle of Shabbat does **not** bring them back: Home Assistant restores
  them as off, and we put them back only after the exit (or at start-up if the exit has
  already passed).
"""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .const import CONF_DRY_RUN, CONF_SUSPEND_AUTOMATIONS

if TYPE_CHECKING:
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)


class Suspender:
    """Turns listed automations off and back on."""

    def __init__(self, hass: HomeAssistant, store: ShabbatStore) -> None:
        self.hass = hass
        self.store = store

    @property
    def suspended(self) -> list[str]:
        """Registry ids of the automations we turned off and still owe a turn-on."""
        return self.store.data.setdefault("suspended_automations", [])

    def _entity_id(self, registry_id: str) -> str | None:
        entry = er.async_get(self.hass).entities.get_entry(registry_id)
        return entry.entity_id if entry else None

    async def suspend(self) -> None:
        """Turn off every listed automation that is currently on."""
        listed: list[str] = self.store.settings[CONF_SUSPEND_AUTOMATIONS]
        dry_run = bool(self.store.settings[CONF_DRY_RUN])
        for registry_id in listed:
            entity_id = self._entity_id(registry_id)
            if entity_id is None:
                self.store.log("suspend_unknown", automation=registry_id)
                continue
            state = self.hass.states.get(entity_id)
            if state is None or state.state != "on":
                continue  # already off (or not there): not ours to bring back
            if dry_run:
                self.store.log("dry_run_suspend", automation=entity_id)
                continue
            try:
                await self.hass.services.async_call(
                    "automation",
                    "turn_off",
                    {"entity_id": entity_id, "stop_actions": False},
                    blocking=True,
                )
            except Exception as err:
                _LOGGER.warning("Could not suspend %s: %s", entity_id, err)
                self.store.log("suspend_failed", automation=entity_id)
                continue
            if registry_id not in self.suspended:
                self.suspended.append(registry_id)
            self.store.log("suspended", automation=entity_id)
        self.store.schedule_save()

    async def restore(self) -> None:
        """Turn back on what we turned off, and forget it."""
        for registry_id in list(self.suspended):
            entity_id = self._entity_id(registry_id)
            if entity_id is not None:
                state = self.hass.states.get(entity_id)
                if state is not None and state.state == "off":
                    try:
                        await self.hass.services.async_call(
                            "automation", "turn_on", {"entity_id": entity_id}, blocking=True
                        )
                        self.store.log("restored", automation=entity_id)
                    except Exception as err:
                        _LOGGER.warning("Could not restore %s: %s", entity_id, err)
                        self.store.log("restore_failed", automation=entity_id)
                        continue  # keep it on the list and try again later
            self.suspended.remove(registry_id)
        self.store.schedule_save()
