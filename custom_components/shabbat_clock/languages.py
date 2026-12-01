"""Which language each person sees and receives (spec section 12.6).

A language belongs to a **person** (a Home Assistant user), not to a device:

1. the pages show the language the user chose for Shabbat Clock, else the language of their
   Home Assistant profile, else the system language;
2. a notification goes to a phone in the language of the person that phone belongs to (the user
   who signed in to the Companion App on it), by the same order;
3. only if a phone has an explicit language of its own (an old setting) does that win.

So one person with two phones, or a phone passed between people, always gets the language of
the person it is for.
"""

from __future__ import annotations

import logging
import re
from pathlib import Path
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr

from .const import DOMAIN

if TYPE_CHECKING:
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)

AUTO = "auto"
FRONTEND_TRANSLATIONS = Path(__file__).parent / "frontend" / "translations"
LANGUAGE_PATTERN = re.compile(r"^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$")
MOBILE_APP = "mobile_app"


class LanguageError(ValueError):
    """An invalid language."""


def _languages(store: ShabbatStore) -> dict[str, str]:
    users = store.data.setdefault("users", {"roles": {}, "default_role": "viewer"})
    return users.setdefault("languages", {})


def language_override(store: ShabbatStore, user_id: str) -> str | None:
    """The language a user chose for Shabbat Clock, or None for "same as my profile"."""
    value = _languages(store).get(user_id)
    return None if value in (None, AUTO) else value


def set_language_override(store: ShabbatStore, user_id: str, language: str) -> None:
    if language != AUTO and not LANGUAGE_PATTERN.match(language):
        raise LanguageError(f"Invalid language {language!r}")
    if language == AUTO:
        _languages(store).pop(user_id, None)
    else:
        _languages(store)[user_id] = language
    store.schedule_save()


async def async_available_languages(hass: HomeAssistant) -> list[str]:
    """The languages the pages are translated into (one file per language)."""
    cache = hass.data.setdefault(DOMAIN, {})
    if "available_languages" not in cache:

        def scan() -> list[str]:
            if not FRONTEND_TRANSLATIONS.is_dir():
                return ["en"]
            return sorted(path.stem for path in FRONTEND_TRANSLATIONS.glob("*.json"))

        cache["available_languages"] = await hass.async_add_executor_job(scan)
    return cache["available_languages"]


async def async_profile_language(hass: HomeAssistant, user_id: str) -> str | None:
    """The language in the user's Home Assistant profile (None if it cannot be read)."""
    try:
        from homeassistant.components.frontend.storage import async_user_store

        store = await async_user_store(hass, user_id)
        language = (store.data.get("language") or {}).get("language")
        return str(language) if language else None
    except Exception:
        _LOGGER.debug("Could not read the profile language of %s", user_id, exc_info=True)
        return None


async def async_user_language(hass: HomeAssistant, store: ShabbatStore, user_id: str | None) -> str:
    """Override for Shabbat Clock, else the profile language, else the system language."""
    if user_id:
        override = language_override(store, user_id)
        if override:
            return override
        profile = await async_profile_language(hass, user_id)
        if profile:
            return profile
    return hass.config.language


def phone_owner(hass: HomeAssistant, phone: dict[str, Any]) -> str | None:
    """The Home Assistant user a phone belongs to (who signed in to the Companion App)."""
    if phone.get("user_id"):
        return str(phone["user_id"])
    device_id = phone.get("device_id")
    device = dr.async_get(hass).async_get(device_id) if device_id else None
    candidates = list(device.config_entries) if device else []
    for entry in hass.config_entries.async_entries(MOBILE_APP):
        if entry.entry_id in candidates or (
            phone.get("name") and entry.data.get("device_name") == phone["name"]
        ):
            user_id = entry.data.get("user_id")
            if user_id:
                return str(user_id)
    return None


async def async_phone_language(
    hass: HomeAssistant, store: ShabbatStore, phone: dict[str, Any]
) -> str:
    """The language a notification to this phone is written in."""
    explicit = phone.get("language") or AUTO
    if explicit != AUTO:
        return str(explicit)
    return await async_user_language(hass, store, phone_owner(hass, phone))
