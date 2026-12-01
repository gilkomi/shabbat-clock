"""Notification texts, loaded from ``messages/<lang>.json`` (spec section 12.6).

Home Assistant's translation system has no category for notification bodies, so these
live next to ``translations/`` in their own folder. Lookup falls back
language -> base language -> English, key by key, so a partial translation never
breaks anything. Texts avoid grammatical number and gender on purpose: ``{count}`` and
``{name}`` are substituted into neutral sentences.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant

from .const import DOMAIN

MESSAGES_DIR = Path(__file__).parent / "messages"
FALLBACK_LANGUAGE = "en"
_CACHE_KEY = "messages_cache"


def language_chain(language: str) -> list[str]:
    """['pt-BR'] -> ['en', 'pt', 'pt-BR'] (base first, most specific last)."""
    language = (language or FALLBACK_LANGUAGE).replace("_", "-")
    chain = [FALLBACK_LANGUAGE]
    base = language.split("-")[0]
    for candidate in (base, language):
        if candidate not in chain:
            chain.append(candidate)
    return chain


def _merge(base: dict[str, Any], override: dict[str, Any]) -> dict[str, Any]:
    result = dict(base)
    for key, value in override.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = _merge(result[key], value)
        else:
            result[key] = value
    return result


def _load_file(language: str) -> dict[str, Any]:
    path = MESSAGES_DIR / f"{language}.json"
    if not path.is_file():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


async def async_get_messages(hass: HomeAssistant, language: str) -> dict[str, Any]:
    """Return the merged messages for ``language`` (cached)."""
    cache: dict[str, dict[str, Any]] = hass.data.setdefault(DOMAIN, {}).setdefault(_CACHE_KEY, {})
    if language in cache:
        return cache[language]

    def build() -> dict[str, Any]:
        merged: dict[str, Any] = {}
        for code in language_chain(language):
            merged = _merge(merged, _load_file(code))
        return merged

    cache[language] = await hass.async_add_executor_job(build)
    return cache[language]
