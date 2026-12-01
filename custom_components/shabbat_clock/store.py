"""Persistent storage (spec section 5): settings, phones, zones, the cycle and a log.

The store is versioned. Anything added later gets a migration step so an upgrade never
loses data. Settings carry a ``revision`` for optimistic locking: an update that was
made against an older revision is rejected (spec section 14.5).
"""

from __future__ import annotations

import copy
from collections.abc import Mapping
from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import (
    DEFAULT_SETTINGS,
    LOG_MAX_ENTRIES,
    STORAGE_KEY,
    STORAGE_MINOR_VERSION,
    STORAGE_VERSION,
)

SAVE_DELAY_SECONDS = 2


class RevisionConflictError(Exception):
    """The caller edited an outdated copy of the settings."""


def _default_data() -> dict[str, Any]:
    return {
        "settings": copy.deepcopy(DEFAULT_SETTINGS),
        "settings_revision": 1,
        "phones": [],
        "zones": {},
        "devices": {},
        "room_zone": {},
        "light_override": {},
        "users": {"roles": {}, "default_role": "viewer"},
        "cycle": None,
        "last_finished_cycle": None,
        "pending_skips": {},
        "preset_plan": None,
        "initialized": False,
        "checklist": {"items": [], "seeded": False, "reset_pending": False},
        "log": [],
    }


class _MigratingStore(Store[dict[str, Any]]):
    """A ``Store`` that upgrades older files in place."""

    async def _async_migrate_func(
        self, old_major_version: int, old_minor_version: int, old_data: dict[str, Any]
    ) -> dict[str, Any]:
        data = dict(old_data)
        if old_major_version == 1 and old_minor_version < 2:
            # Minor 2 added zones, devices, room/light assignment, users and revisions.
            for key, value in _default_data().items():
                data.setdefault(key, copy.deepcopy(value))
        return data


class ShabbatStore:
    """Thin wrapper over Home Assistant's ``Store`` with defaults and a ring-buffer log."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        # One store per config entry, so a second instance (a second home) never collides.
        self._store = _MigratingStore(
            hass,
            STORAGE_VERSION,
            f"{STORAGE_KEY}.{entry_id}",
            minor_version=STORAGE_MINOR_VERSION,
        )
        self.data: dict[str, Any] = _default_data()

    async def async_load(self) -> None:
        """Load from disk, filling in anything missing with defaults."""
        stored = await self._store.async_load()
        data = _default_data()
        if stored:
            for key, value in stored.items():
                if key == "settings" and isinstance(value, dict):
                    data["settings"].update(value)
                else:
                    data[key] = value
        self.data = data

    def schedule_save(self) -> None:
        """Save soon (debounced)."""
        self._store.async_delay_save(lambda: self.data, SAVE_DELAY_SECONDS)

    async def async_save_now(self) -> None:
        """Save immediately (used on unload)."""
        await self._store.async_save(self.data)

    # --- settings ---------------------------------------------------------------------
    @property
    def settings(self) -> dict[str, Any]:
        return self.data["settings"]

    @property
    def settings_revision(self) -> int:
        return int(self.data["settings_revision"])

    def update_settings(
        self, changes: Mapping[str, Any], *, expected_revision: int | None = None
    ) -> int:
        """Apply ``changes`` and return the new revision.

        Raises ``RevisionConflictError`` if ``expected_revision`` is given and stale, and
        ``ValueError`` for unknown keys.
        """
        unknown = set(changes) - set(DEFAULT_SETTINGS)
        if unknown:
            raise ValueError(f"Unknown settings: {sorted(unknown)}")
        if expected_revision is not None and expected_revision != self.settings_revision:
            raise RevisionConflictError(
                f"Settings changed (revision {self.settings_revision}, "
                f"expected {expected_revision})"
            )
        self.data["settings"].update(changes)
        self.data["settings_revision"] = self.settings_revision + 1
        self.schedule_save()
        return self.settings_revision

    # --- log ----------------------------------------------------------------------------
    def log(self, event: str, **details: Any) -> None:
        """Append to the ring-buffer log."""
        entry = {"ts": dt_util.utcnow().isoformat(), "event": event, **details}
        log: list[dict[str, Any]] = self.data["log"]
        log.append(entry)
        if len(log) > LOG_MAX_ENTRIES:
            del log[: len(log) - LOG_MAX_ENTRIES]
        self.schedule_save()

    def recent_log(self, limit: int = 50) -> list[dict[str, Any]]:
        return list(self.data["log"][-limit:])

    # --- helpers ------------------------------------------------------------------------
    @staticmethod
    def parse_dt(value: str | None) -> datetime | None:
        return dt_util.parse_datetime(value) if value else None
