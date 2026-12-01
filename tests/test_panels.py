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


def test_the_new_look_is_built_beside_the_classic_one():
    assert (panels.FRONTEND_NEXT_DIR / panels.BUNDLE).stat().st_size > 10_000
    assert panels.FRONTEND_NEXT_DIR != panels.FRONTEND_DIR
    for lang in ("en", "he"):
        path = panels.FRONTEND_NEXT_DIR / "translations" / f"{lang}.json"
        data = json.loads(path.read_text("utf8"))
        assert data["settings.group.home"]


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
    assert added == [
        panels.VIEW_PATH,
        panels.SETTINGS_PATH,
        panels.VIEW_PATH_NEXT,
        panels.SETTINGS_PATH_NEXT,
    ]
    calls = [call.kwargs for call in register.await_args_list]
    view, settings, view_next, settings_next = calls
    assert view["require_admin"] is False and settings["require_admin"] is True
    assert view["sidebar_title"] == "שעון שבת"
    assert "?v=" in view["module_url"]
    add_js.assert_called_once()  # only the classic bundle is loaded on every page
    # the new look has its own folder, its own element names and its own two pages
    assert view_next["webcomponent_name"] == "shabbatx-clock-view-panel"
    assert settings_next["webcomponent_name"] == "shabbatx-clock-settings-panel"
    assert settings_next["require_admin"] is True and view_next["require_admin"] is False
    assert view_next["sidebar_title"] == "שעון שבת (חדש)"
    assert view_next["module_url"].startswith(panels.STATIC_URL_NEXT)
    assert hass.http.async_register_static_paths.await_count == 2


async def test_either_page_can_be_left_out_of_the_sidebar(hass):
    hass.config.components.update({"frontend", "http"})
    hass.http = MagicMock(async_register_static_paths=AsyncMock())
    with (
        patch("homeassistant.components.panel_custom.async_register_panel", AsyncMock()),
        patch("homeassistant.components.frontend.add_extra_js_url"),
    ):
        added = await panels.async_register_panels(hass, {"panel_view": False})
    assert added == [panels.SETTINGS_PATH, panels.SETTINGS_PATH_NEXT]
