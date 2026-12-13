"""A melody at the start and at the end of Shabbat, played on any audio device.

Every ``media_player`` can be chosen (speakers, TVs, cast devices, ...), one or several at once.
The melody plays at the cycle's entry or exit, moved earlier or later by a number of minutes.

* uploaded files live in ``<config>/shabbat_clock_music`` and are served at ``MUSIC_URL``,
* the default melody ships inside the integration and is served at ``DEFAULT_URL``,
* each moment is a *job* kept in the store (``melody_jobs``) so a melody that is due a few
  minutes after Shabbat ended (the cycle is gone by then) still plays, and never plays twice.
"""

from __future__ import annotations

import logging
import re
from datetime import datetime, timedelta
from pathlib import Path
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.network import NoURLAvailableError, get_url
from homeassistant.util import dt as dt_util

from .const import (
    CONF_DRY_RUN,
    CONF_MELODY_ENTRY_ENABLED,
    CONF_MELODY_ENTRY_FILE,
    CONF_MELODY_ENTRY_OFFSET_MIN,
    CONF_MELODY_EXIT_ENABLED,
    CONF_MELODY_EXIT_FILE,
    CONF_MELODY_EXIT_OFFSET_MIN,
    CONF_MELODY_PLAYERS,
    CONF_MELODY_VOLUME,
    DOMAIN,
)

if TYPE_CHECKING:
    from .cycle import CycleRecord
    from .store import ShabbatStore

_LOGGER = logging.getLogger(__name__)

MUSIC_URL = f"/{DOMAIN}_music"
DEFAULT_URL = f"/{DOMAIN}_default_music"
DEFAULT_FILE = "default.wav"
BUNDLED_DIR = Path(__file__).parent / "music"
ALLOWED_SUFFIXES = (".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac")
MAX_UPLOAD_BYTES = 25 * 1024 * 1024
LATE_GRACE = timedelta(minutes=10)  # a melody this much overdue is dropped, not played late
MAX_DONE = 30
MAX_OFFSET_MIN = 180


def music_dir(hass: HomeAssistant) -> Path:
    return Path(hass.config.path(f"{DOMAIN}_music"))


def clean_name(name: str) -> str:
    """A safe file name: no folders, no odd characters, an allowed extension."""
    base = Path(name.replace("\\", "/")).name
    stem, suffix = Path(base).stem, Path(base).suffix.lower()
    if suffix not in ALLOWED_SUFFIXES:
        raise ValueError(f"Only {', '.join(ALLOWED_SUFFIXES)} files are accepted")
    stem = re.sub(r"[^\w\-. ()]", "_", stem, flags=re.UNICODE).strip(" .") or "melody"
    return f"{stem[:80]}{suffix}"


def list_files(hass: HomeAssistant) -> list[dict[str, Any]]:
    """The uploaded files (blocking: call from the executor)."""
    folder = music_dir(hass)
    files: list[dict[str, Any]] = []
    if folder.is_dir():
        for path in sorted(folder.iterdir()):
            if path.is_file() and path.suffix.lower() in ALLOWED_SUFFIXES:
                files.append({"name": path.name, "size": path.stat().st_size})
    return files


def file_url(hass: HomeAssistant, name: str | None) -> str:
    """The address a media player can fetch; an empty name means the default melody."""
    if not name or name == DEFAULT_FILE:
        path = f"{DEFAULT_URL}/{DEFAULT_FILE}"
    else:
        path = f"{MUSIC_URL}/{name}"
    try:
        base = get_url(hass, prefer_external=False)
    except NoURLAvailableError:
        base = get_url(hass, allow_external=True, prefer_external=True)
    return f"{base}{path}"


async def play(hass: HomeAssistant, players: list[str], name: str | None, volume: int) -> list[str]:
    """Play ``name`` on every player. Returns the players that could not be started."""
    url = file_url(hass, name)
    failed: list[str] = []
    for entity_id in players:
        state = hass.states.get(entity_id)
        if state is None or state.state == "unavailable":
            failed.append(entity_id)
            continue
        try:
            if 0 < volume <= 100:
                await hass.services.async_call(
                    "media_player",
                    "volume_set",
                    {"entity_id": entity_id, "volume_level": volume / 100},
                    blocking=True,
                )
            await hass.services.async_call(
                "media_player",
                "play_media",
                {
                    "entity_id": entity_id,
                    "media_content_id": url,
                    "media_content_type": "music",
                },
                blocking=True,
            )
        except Exception as err:
            _LOGGER.warning("Could not play the melody on %s: %s", entity_id, err)
            failed.append(entity_id)
    return failed


class MelodyScheduler:
    """Keeps one job per cycle and moment, and plays each when it is due."""

    def __init__(self, hass: HomeAssistant, store: ShabbatStore) -> None:
        self.hass = hass
        self.store = store

    @property
    def jobs(self) -> dict[str, dict[str, Any]]:
        return self.store.data.setdefault("melody_jobs", {})

    @property
    def done(self) -> list[str]:
        return self.store.data.setdefault("melody_done", [])

    def sync(self, cycle: CycleRecord | None) -> None:
        """Create or move the jobs of the current cycle from the current settings."""
        if cycle is None or cycle.test is not None:
            return
        settings = self.store.settings
        for kind, at, enabled, offset, file in (
            (
                "entry",
                cycle.entry_at,
                settings[CONF_MELODY_ENTRY_ENABLED],
                settings[CONF_MELODY_ENTRY_OFFSET_MIN],
                settings[CONF_MELODY_ENTRY_FILE],
            ),
            (
                "exit",
                cycle.exit_at,
                settings[CONF_MELODY_EXIT_ENABLED],
                settings[CONF_MELODY_EXIT_OFFSET_MIN],
                settings[CONF_MELODY_EXIT_FILE],
            ),
        ):
            job_id = f"{cycle.cycle_id}:{kind}"
            if job_id in self.done:
                continue
            if not enabled or not settings[CONF_MELODY_PLAYERS]:
                self.jobs.pop(job_id, None)
                continue
            due = at + timedelta(minutes=int(offset))
            away = cycle.plan.value == "away"
            self.jobs[job_id] = {
                "kind": kind,
                "due": due.isoformat(),
                "file": file or "",
                "skip": away,
            }
        self.store.schedule_save()

    def next_due(self, now: datetime) -> datetime | None:
        dues = [dt_util.parse_datetime(job["due"]) for job in self.jobs.values() if job.get("due")]
        future = [d for d in dues if d is not None and d > now]
        return min(future) if future else None

    async def run_due(self, now: datetime) -> None:
        """Play what is due; drop what is stale."""
        for job_id, job in list(self.jobs.items()):
            due = dt_util.parse_datetime(job.get("due", ""))
            if due is None:
                self.jobs.pop(job_id, None)
                continue
            if due > now:
                continue
            self.jobs.pop(job_id, None)
            self.done.append(job_id)
            del self.done[:-MAX_DONE]
            self.store.schedule_save()
            if now - due > LATE_GRACE:
                self.store.log("melody_missed", job=job_id, due=job["due"])
                continue
            if job.get("skip"):
                self.store.log("melody_skipped", job=job_id, reason="away")
                continue
            settings = self.store.settings
            players = list(settings[CONF_MELODY_PLAYERS])
            if settings[CONF_DRY_RUN]:
                self.store.log("melody_dry_run", job=job_id, players=players)
                continue
            failed = await play(
                self.hass, players, job.get("file"), int(settings[CONF_MELODY_VOLUME])
            )
            self.store.log(
                "melody",
                job=job_id,
                file=job.get("file") or DEFAULT_FILE,
                ok=[p for p in players if p not in failed],
                failed=failed,
            )


def validate_melody_settings(changes: dict[str, Any]) -> None:
    """Raise ValueError for a melody setting that makes no sense."""
    for key in (CONF_MELODY_ENTRY_ENABLED, CONF_MELODY_EXIT_ENABLED):
        if key in changes and not isinstance(changes[key], bool):
            raise ValueError(f"{key} must be true or false")
    for key in (CONF_MELODY_ENTRY_OFFSET_MIN, CONF_MELODY_EXIT_OFFSET_MIN):
        if key in changes:
            value = changes[key]
            if isinstance(value, bool) or not isinstance(value, int):
                raise ValueError(f"{key} must be a whole number of minutes")
            if abs(value) > MAX_OFFSET_MIN:
                raise ValueError(f"{key} must be within {MAX_OFFSET_MIN} minutes")
    if CONF_MELODY_VOLUME in changes:
        value = changes[CONF_MELODY_VOLUME]
        if isinstance(value, bool) or not isinstance(value, int) or not 0 <= value <= 100:
            raise ValueError("melody_volume must be 0 to 100")
    if CONF_MELODY_PLAYERS in changes:
        players = changes[CONF_MELODY_PLAYERS]
        if not isinstance(players, list) or not all(
            isinstance(p, str) and p.startswith("media_player.") for p in players
        ):
            raise ValueError("melody_players must be a list of media_player entities")
        changes[CONF_MELODY_PLAYERS] = list(dict.fromkeys(players))
    for key in (CONF_MELODY_ENTRY_FILE, CONF_MELODY_EXIT_FILE):
        if key in changes:
            value = changes[key]
            if not isinstance(value, str):
                raise ValueError(f"{key} must be a file name")
            if value and value != DEFAULT_FILE:
                changes[key] = clean_name(value)
