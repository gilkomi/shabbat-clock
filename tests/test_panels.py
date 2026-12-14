"""The pages are registered only when Home Assistant has a front end, and the bundle ships."""

from __future__ import annotations

import json
from unittest.mock import AsyncMock, MagicMock, patch

from custom_components.shabbat_clock import panels

from .conftest import at_helper as at
from .test_circuit_engine import go


def test_the_built_bundle_and_translations_are_part_of_the_integration():
    assert (panels.FRONTEND_DIR / panels.BUNDLE).stat().st_size > 10_000
    for lang in ("en", "he"):
        data = json.loads((panels.FRONTEND_DIR / "translations" / f"{lang}.json").read_text("utf8"))
        assert data["view.title"]


async def test_no_front_end_means_no_panels(hass, jewish_calendar, freezer):
    c = await go(hass, jewish_calendar, freezer, at(30, 14))
    assert c.panel_paths == []


async def test_both_panels_are_registered_and_the_settings_one_needs_an_administrator(hass):
    hass.config.components.update({"frontend", "http"})
    hass.config.language = "he"
    hass.http = MagicMock(async_register_static_paths=AsyncMock())
    register = AsyncMock()
    with (
        patch("homeassistant.components.panel_custom.async_register_panel", register),
        patch("homeassistant.components.frontend.add_extra_js_url") as add_js,
    ):
        added = await panels.async_register_panels(hass, {})
    assert added == [panels.VIEW_PATH, panels.SETTINGS_PATH]
    calls = [call.kwargs for call in register.await_args_list]
    view, settings = calls
    assert view["require_admin"] is False and settings["require_admin"] is True
    assert view["sidebar_title"] == "שעון שבת"
    assert "?v=" in view["module_url"]
    add_js.assert_called_once()
    assert view["webcomponent_name"] == "shabbat-clock-view-panel"
    assert settings["webcomponent_name"] == "shabbat-clock-settings-panel"
    assert hass.http.async_register_static_paths.await_count == 1


async def test_either_page_can_be_left_out_of_the_sidebar(hass):
    hass.config.components.update({"frontend", "http"})
    hass.http = MagicMock(async_register_static_paths=AsyncMock())
    with (
        patch("homeassistant.components.panel_custom.async_register_panel", AsyncMock()),
        patch("homeassistant.components.frontend.add_extra_js_url"),
    ):
        added = await panels.async_register_panels(hass, {"panel_view": False})
    assert added == [panels.SETTINGS_PATH]
