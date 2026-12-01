"""Shared fixtures: a fake Jewish Calendar and helpers to drive time."""

from __future__ import annotations

from collections.abc import Generator
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    MockModule,
    mock_integration,
)

from custom_components.shabbat_clock.const import DOMAIN

TZ = ZoneInfo("Asia/Jerusalem")

# 30-31 Oct 2026, Tel Aviv (after the clocks went back): UTC+2.
CANDLE = datetime(2026, 10, 30, 16, 35, tzinfo=TZ)
HAVDALAH = datetime(2026, 10, 31, 17, 29, tzinfo=TZ)


@pytest.fixture(autouse=True)
def _enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Allow Home Assistant to load the integration from ``custom_components``."""


@pytest.fixture(autouse=True)
async def _timezone(hass: HomeAssistant) -> Generator[None]:
    await hass.config.async_set_time_zone("Asia/Jerusalem")
    yield
    dt_util.set_default_time_zone(dt_util.UTC)


@pytest.fixture(autouse=True)
def _fast_actuator(monkeypatch: pytest.MonkeyPatch) -> None:
    """Do not wait real seconds for verification in tests."""
    monkeypatch.setattr("custom_components.shabbat_clock.actuator.VERIFY_DELAY_SECONDS", 0)


@pytest.fixture(autouse=True)
def _mock_jewish_calendar_integration(hass: HomeAssistant) -> None:
    """Stand in for the real integration, which needs the ``hdate`` package."""
    mock_integration(hass, MockModule("jewish_calendar"))


@pytest.fixture
def jewish_calendar(hass: HomeAssistant) -> dict[str, str]:
    """Register fake Jewish Calendar entities (found by translation key, like the real ones)."""
    entry = MockConfigEntry(domain="jewish_calendar")
    entry.add_to_hass(hass)
    registry = er.async_get(hass)
    ids: dict[str, str] = {}
    for key, domain in (
        ("upcoming_candle_lighting", "sensor"),
        ("upcoming_havdalah", "sensor"),
        ("issur_melacha_in_effect", "binary_sensor"),
    ):
        item = registry.async_get_or_create(
            domain, "jewish_calendar", f"test_{key}", config_entry=entry, translation_key=key
        )
        ids[key] = item.entity_id
    return ids


def set_calendar(
    hass: HomeAssistant,
    ids: dict[str, str],
    *,
    candle: datetime = CANDLE,
    havdalah: datetime = HAVDALAH,
    issur: bool = False,
) -> None:
    hass.states.async_set(ids["upcoming_candle_lighting"], candle.isoformat())
    hass.states.async_set(ids["upcoming_havdalah"], havdalah.isoformat())
    hass.states.async_set(ids["issur_melacha_in_effect"], "on" if issur else "off")


def at_helper(day: int, hour: int, minute: int = 0) -> datetime:
    """A local time in the week of 30 Oct 2026."""
    return datetime(2026, 10, day, hour, minute, tzinfo=TZ)


def make_entry(phones: list[dict[str, Any]] | None = None, **settings: Any) -> MockConfigEntry:
    """A config entry carrying the initial data the config flow would have produced."""
    return MockConfigEntry(
        domain=DOMAIN,
        title="Shabbat Clock",
        data={"initial": {"settings": settings, "phones": phones or []}},
    )


def phone(pid: str, tracker: str, **extra: Any) -> dict[str, Any]:
    return {
        "id": pid,
        "name": pid.title(),
        "device_id": None,
        "notify": f"notify.mobile_app_{pid}",
        "device_tracker": tracker,
        "extra_presence_entities": [],
        "receive_notifications": True,
        "counts_for_presence": True,
        "language": "auto",
        "channel": "mobile_app",
        **extra,
    }
