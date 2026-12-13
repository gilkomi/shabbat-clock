"""Upload, list, delete and test the melodies; serve them to the media players."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import voluptuous as vol
from aiohttp import web
from homeassistant.components import websocket_api
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.core import HomeAssistant, callback

from .const import CONF_MELODY_PLAYERS, CONF_MELODY_VOLUME, DOMAIN
from .melody import (
    ALLOWED_SUFFIXES,
    BUNDLED_DIR,
    DEFAULT_FILE,
    DEFAULT_URL,
    MAX_UPLOAD_BYTES,
    MUSIC_URL,
    clean_name,
    list_files,
    music_dir,
    play,
)

_LOGGER = logging.getLogger(__name__)
UPLOAD_URL = f"/api/{DOMAIN}/music_upload"


def _coordinator(hass: HomeAssistant):
    for entry in hass.config_entries.async_entries(DOMAIN):
        if hasattr(entry, "runtime_data"):
            return entry.runtime_data
    return None


class MelodyUploadView(HomeAssistantView):
    """POST a multipart form with one ``file`` field. Administrators only."""

    url = UPLOAD_URL
    name = f"api:{DOMAIN}:music_upload"
    requires_auth = True

    async def post(self, request: web.Request) -> web.Response:
        hass: HomeAssistant = request.app["hass"]
        user = request.get("hass_user")
        if user is None or not user.is_admin:
            return self.json_message("Administrators only", 403)
        reader = await request.multipart()
        field = await reader.next()
        if field is None or getattr(field, "name", "") != "file" or not field.filename:
            return self.json_message("Send the file in a form field named file", 400)
        try:
            name = clean_name(field.filename)
        except ValueError as err:
            return self.json_message(str(err), 400)
        data = bytearray()
        while chunk := await field.read_chunk(64 * 1024):
            data.extend(chunk)
            if len(data) > MAX_UPLOAD_BYTES:
                return self.json_message("The file is too large (25 MB at most)", 413)
        if not data:
            return self.json_message("The file is empty", 400)

        def write() -> None:
            folder = music_dir(hass)
            folder.mkdir(parents=True, exist_ok=True)
            (folder / name).write_bytes(bytes(data))

        await hass.async_add_executor_job(write)
        coordinator = _coordinator(hass)
        if coordinator is not None:
            coordinator.store.log("melody_uploaded", file=name, user=user.id, size=len(data))
        return self.json({"name": name, "size": len(data)})


async def async_register_music(hass: HomeAssistant) -> None:
    """Static paths and the upload view (once per Home Assistant run)."""
    if hass.data.get(f"{DOMAIN}_music_registered") or "http" not in hass.config.components:
        return
    hass.data[f"{DOMAIN}_music_registered"] = True
    folder = music_dir(hass)
    await hass.async_add_executor_job(lambda: folder.mkdir(parents=True, exist_ok=True))
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(MUSIC_URL, str(folder), cache_headers=False),
            StaticPathConfig(DEFAULT_URL, str(BUNDLED_DIR), cache_headers=True),
        ]
    )
    hass.http.register_view(MelodyUploadView())


def _admin(connection: websocket_api.ActiveConnection) -> bool:
    return bool(connection.user and connection.user.is_admin)


@callback
def async_register_music_commands(hass: HomeAssistant) -> None:
    if hass.data.get(f"{DOMAIN}_music_ws_registered"):
        return
    hass.data[f"{DOMAIN}_music_ws_registered"] = True
    websocket_api.async_register_command(hass, _ws_list)
    websocket_api.async_register_command(hass, _ws_delete)
    websocket_api.async_register_command(hass, _ws_test)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/music_list"})
@websocket_api.async_response
async def _ws_list(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    if not _admin(connection):
        connection.send_error(msg["id"], "unauthorized", "Administrators only")
        return
    files = await hass.async_add_executor_job(list_files, hass)
    connection.send_result(
        msg["id"],
        {"files": files, "default": DEFAULT_FILE, "accepted": list(ALLOWED_SUFFIXES)},
    )


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/music_delete", vol.Required("name"): str}
)
@websocket_api.async_response
async def _ws_delete(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    if not _admin(connection):
        connection.send_error(msg["id"], "unauthorized", "Administrators only")
        return
    try:
        name = clean_name(msg["name"])
    except ValueError as err:
        connection.send_error(msg["id"], "invalid", str(err))
        return

    def remove() -> bool:
        path: Path = music_dir(hass) / name
        if path.is_file():
            path.unlink()
            return True
        return False

    removed = await hass.async_add_executor_job(remove)
    coordinator = _coordinator(hass)
    if removed and coordinator is not None:
        # a setting that pointed at the deleted file falls back to the default melody
        changes = {
            key: ""
            for key in ("melody_entry_file", "melody_exit_file")
            if coordinator.store.settings.get(key) == name
        }
        if changes:
            await coordinator.async_update_settings(changes)
        coordinator.store.log("melody_deleted", file=name)
    connection.send_result(msg["id"], {"removed": removed})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/music_test",
        vol.Optional("name", default=""): str,
        vol.Optional("players"): [str],
    }
)
@websocket_api.async_response
async def _ws_test(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Play a file now on the chosen players, to hear how it sounds."""
    if not _admin(connection):
        connection.send_error(msg["id"], "unauthorized", "Administrators only")
        return
    coordinator = _coordinator(hass)
    settings = coordinator.store.settings if coordinator is not None else {}
    players = msg.get("players") or list(settings.get(CONF_MELODY_PLAYERS, []))
    if not players:
        connection.send_error(msg["id"], "invalid", "Choose at least one device first")
        return
    failed = await play(hass, players, msg["name"], int(settings.get(CONF_MELODY_VOLUME, 0)))
    connection.send_result(msg["id"], {"failed": failed})
