"""Phones: discovery of Companion App devices and per-phone presence (spec 5.2, 7.1)."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util import slugify

from .presence import PhonePresence, phone_presence

MOBILE_APP = "mobile_app"
POSITIVE_SIGNAL_STATES = frozenset({"home", "on"})


def discover_phones(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Return every Companion App device as a ready-to-use phone record.

    Nothing here is specific to one household: every ``mobile_app`` config entry is
    offered, and the notify service name and tracker entity are derived the same way
    the Companion App derives them.
    """
    ent_reg = er.async_get(hass)
    dev_reg = dr.async_get(hass)
    phones: list[dict[str, Any]] = []

    for entry in hass.config_entries.async_entries(MOBILE_APP):
        device_name = entry.data.get("device_name") or entry.title
        device = next(iter(dr.async_entries_for_config_entry(dev_reg, entry.entry_id)), None)
        tracker = next(
            (
                ent.entity_id
                for ent in er.async_entries_for_config_entry(ent_reg, entry.entry_id)
                if ent.domain == "device_tracker"
            ),
            None,
        )
        phones.append(
            {
                "id": slugify(device_name),
                "name": device_name,
                "device_id": device.id if device else None,
                "notify": f"notify.mobile_app_{slugify(device_name)}",
                "device_tracker": tracker,
                "extra_presence_entities": [],
                "receive_notifications": True,
                "counts_for_presence": True,
                "language": "auto",
                "channel": "mobile_app",
                "os": entry.data.get("os_name"),
                "user_id": entry.data.get("user_id"),
            }
        )
    return phones


def _signal_is_home(hass: HomeAssistant, entity_ids: list[str]) -> bool:
    """True if any extra presence entity reports home (``home`` or ``on``)."""
    for entity_id in entity_ids:
        state = hass.states.get(entity_id)
        if state is not None and state.state.lower() in POSITIVE_SIGNAL_STATES:
            return True
    return False


def evaluate_phone(
    hass: HomeAssistant, phone: dict[str, Any], *, now: datetime, away_confirm_minutes: int
) -> PhonePresence:
    """Presence of one configured phone, from the live states."""
    tracker_id = phone.get("device_tracker")
    state = hass.states.get(tracker_id) if tracker_id else None
    return phone_presence(
        state.state if state else None,
        state.last_changed if state else None,
        extra_signals_home=_signal_is_home(hass, phone.get("extra_presence_entities", [])),
        now=now,
        away_confirm_minutes=away_confirm_minutes,
    )


def _has_service(hass: HomeAssistant, full_name: str) -> bool:
    domain, _, service = full_name.partition(".")
    return hass.services.has_service(domain, service)


def resolve_notify_service(hass: HomeAssistant, phone: dict[str, Any]) -> str | None:
    """Return the phone's ``notify.<service>`` name, or None if it cannot be found.

    The service name depends on the device name, which users rename. When the stored
    name no longer exists, it is re-derived from the Companion App entry of the same
    device (``device_id``) and the record is updated in place.
    """
    current = phone.get("notify")
    if current and _has_service(hass, current):
        return current

    device_id = phone.get("device_id")
    device = dr.async_get(hass).async_get(device_id) if device_id else None
    if device is None:
        return None
    for entry_id in device.config_entries:
        entry = hass.config_entries.async_get_entry(entry_id)
        if entry is None or entry.domain != MOBILE_APP:
            continue
        name = entry.data.get("device_name") or entry.title
        candidate = f"notify.mobile_app_{slugify(name)}"
        if _has_service(hass, candidate):
            phone["notify"] = candidate
            return candidate
    return None
