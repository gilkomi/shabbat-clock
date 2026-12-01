"""The two pages in the sidebar, and the card (spec section 12.0).

The front end is one JavaScript bundle (built from ``frontend-src``) that defines three
elements. It is served from the integration's own ``frontend`` folder, with the version in
the address so a browser or the phone app never keeps showing an old copy. Loading it as an
extra module on every page makes the card available in dashboards without adding a resource
by hand.

* the view page is open to everyone Home Assistant lets in (roles are enforced on the server),
* the settings page is registered with ``require_admin`` so Home Assistant itself refuses it,
  even by direct address, to anyone who is not an administrator.
"""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import CONF_PANEL_SETTINGS, CONF_PANEL_VIEW, DOMAIN

_LOGGER = logging.getLogger(__name__)

FRONTEND_DIR = Path(__file__).parent / "frontend"
STATIC_URL = f"/{DOMAIN}_static"
# The new look (built from ``frontend-next``) is served beside the classic one and has its own
# pair of sidebar pages, so the two can be compared side by side. Its elements have their own
# names (``shabbatx-...``), so both can be loaded in the same page.
FRONTEND_NEXT_DIR = Path(__file__).parent / "frontend_next"
STATIC_URL_NEXT = f"/{DOMAIN}_static_next"
VIEW_PATH_NEXT = "shabbat-clock-next"
SETTINGS_PATH_NEXT = "shabbat-clock-settings-next"
BUNDLE = "shabbat-clock.js"
VIEW_PATH = "shabbat-clock"
SETTINGS_PATH = "shabbat-clock-settings"

TITLES = {
    "he": {"view": "שעון שבת", "settings": "הגדרות שעון שבת"},
    "en": {"view": "Shabbat Clock", "settings": "Shabbat Clock settings"},
}
TITLES_NEXT = {
    "he": {"view": "שעון שבת (חדש)", "settings": "הגדרות שעון שבת (חדש)"},
    "en": {"view": "Shabbat Clock (new)", "settings": "Shabbat Clock settings (new)"},
}


async def _version(hass: HomeAssistant) -> str:
    """The integration's version, from the loader (no file is read in the event loop)."""
    integration = await async_get_integration(hass, DOMAIN)
    return str(integration.version)


def _title(hass: HomeAssistant, which: str, titles: dict = TITLES) -> str:
    language = (hass.config.language or "en").split("-")[0]
    return titles.get(language, titles["en"])[which]


async def async_register_panels(hass: HomeAssistant, settings: dict) -> list[str]:
    """Register the static files, the extra module and the chosen panels.

    Returns the url paths of the panels that were added, so they can be removed on unload.
    Does nothing when Home Assistant's frontend is not loaded (headless installs, tests).
    """
    if "frontend" not in hass.config.components or "http" not in hass.config.components:
        _LOGGER.debug("No frontend: the Shabbat Clock pages are not registered")
        return []
    if not await hass.async_add_executor_job((FRONTEND_DIR / BUNDLE).exists):
        _LOGGER.warning("The Shabbat Clock front end bundle is missing; the pages are not shown")
        return []

    from homeassistant.components import frontend, panel_custom

    if not hass.data.get(f"{DOMAIN}_static_registered"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(FRONTEND_DIR), cache_headers=False)]
        )
        hass.data[f"{DOMAIN}_static_registered"] = True

    url = f"{STATIC_URL}/{BUNDLE}?v={await _version(hass)}"
    frontend.add_extra_js_url(hass, url)

    added: list[str] = []
    if settings.get(CONF_PANEL_VIEW, True):
        await panel_custom.async_register_panel(
            hass,
            webcomponent_name="shabbat-clock-view-panel",
            frontend_url_path=VIEW_PATH,
            module_url=url,
            sidebar_title=_title(hass, "view"),
            sidebar_icon="mdi:candle",
            require_admin=False,
            config={},
        )
        added.append(VIEW_PATH)
    if settings.get(CONF_PANEL_SETTINGS, True):
        await panel_custom.async_register_panel(
            hass,
            webcomponent_name="shabbat-clock-settings-panel",
            frontend_url_path=SETTINGS_PATH,
            module_url=url,
            sidebar_title=_title(hass, "settings"),
            sidebar_icon="mdi:cog-clockwise",
            require_admin=True,
            config={},
        )
        added.append(SETTINGS_PATH)
    hass.data[f"{DOMAIN}_module_url"] = url
    added += await _register_next_panels(hass, settings)
    return added


async def _register_next_panels(hass: HomeAssistant, settings: dict) -> list[str]:
    """The new look: its own static folder and its own two pages, loaded only by those pages."""
    if not await hass.async_add_executor_job((FRONTEND_NEXT_DIR / BUNDLE).exists):
        _LOGGER.debug("The new look is not part of this install")
        return []

    from homeassistant.components import panel_custom

    if not hass.data.get(f"{DOMAIN}_static_next_registered"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL_NEXT, str(FRONTEND_NEXT_DIR), cache_headers=False)]
        )
        hass.data[f"{DOMAIN}_static_next_registered"] = True

    url = f"{STATIC_URL_NEXT}/{BUNDLE}?v={await _version(hass)}"
    added: list[str] = []
    if settings.get(CONF_PANEL_VIEW, True):
        await panel_custom.async_register_panel(
            hass,
            webcomponent_name="shabbatx-clock-view-panel",
            frontend_url_path=VIEW_PATH_NEXT,
            module_url=url,
            sidebar_title=_title(hass, "view", TITLES_NEXT),
            sidebar_icon="mdi:candle",
            require_admin=False,
            config={},
        )
        added.append(VIEW_PATH_NEXT)
    if settings.get(CONF_PANEL_SETTINGS, True):
        await panel_custom.async_register_panel(
            hass,
            webcomponent_name="shabbatx-clock-settings-panel",
            frontend_url_path=SETTINGS_PATH_NEXT,
            module_url=url,
            sidebar_title=_title(hass, "settings", TITLES_NEXT),
            sidebar_icon="mdi:cog-clockwise",
            require_admin=True,
            config={},
        )
        added.append(SETTINGS_PATH_NEXT)
    return added


def async_remove_panels(hass: HomeAssistant, paths: list[str], url: str | None) -> None:
    if not paths:
        return
    from homeassistant.components import frontend

    for path in paths:
        frontend.async_remove_panel(hass, path)
    if url:
        frontend.remove_extra_js_url(hass, url)
