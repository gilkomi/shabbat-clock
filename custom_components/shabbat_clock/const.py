"""Constants for Shabbat Clock."""

from __future__ import annotations

from typing import Any, Final

DOMAIN: Final = "shabbat_clock"

STORAGE_KEY: Final = f"{DOMAIN}.data"
STORAGE_VERSION: Final = 1
STORAGE_MINOR_VERSION: Final = 2

# --- events fired on the Home Assistant bus (spec section 11) ---------------------------
EVENT_ENTERED: Final = f"{DOMAIN}_entered"
EVENT_EXITED: Final = f"{DOMAIN}_exited"
EVENT_PLAN_CHANGED: Final = f"{DOMAIN}_plan_changed"

# --- settings keys -----------------------------------------------------------------------
CONF_ASK_HOURS_BEFORE: Final = "ask_hours_before"
CONF_CHECKLIST_MINUTES_BEFORE: Final = "checklist_minutes_before"
CONF_ENTRY_OFFSET_MIN: Final = "entry_offset_min"
CONF_EXIT_OFFSET_MIN: Final = "exit_offset_min"
CONF_NO_ANSWER_POLICY: Final = "no_answer_policy"
CONF_AWAY_CONFIRM_MINUTES: Final = "away_confirm_minutes"
CONF_RESTART_POLICY: Final = "restart_policy"
CONF_DRY_RUN: Final = "dry_run"
CONF_QUIET_DURING_SHABBAT: Final = "quiet_during_shabbat"
CONF_ENTRY_FAILURE_ALERT: Final = "entry_failure_alert"
CONF_RESET_CHECKLIST_ON_EXIT: Final = "reset_checklist_on_exit"
CONF_PREFLIGHT_MINUTES_BEFORE: Final = "preflight_minutes_before"
CONF_AWAY_OFF_ALL_LIGHTS: Final = "away_off_all_lights"
CONF_AWAY_LIGHTS_EXCLUDE: Final = "away_lights_exclude"
CONF_AWAY_TIMING: Final = "away_timing"
CONF_SUSPEND_AUTOMATIONS: Final = "suspend_automations"
CONF_PANEL_VIEW: Final = "panel_view"
CONF_PANEL_SETTINGS: Final = "panel_settings"
CONF_MELODY_PLAYERS: Final = "melody_players"
CONF_MELODY_VOLUME: Final = "melody_volume"
CONF_MELODY_ENTRY_ENABLED: Final = "melody_entry_enabled"
CONF_MELODY_ENTRY_OFFSET_MIN: Final = "melody_entry_offset_min"
CONF_MELODY_ENTRY_FILE: Final = "melody_entry_file"
CONF_MELODY_EXIT_ENABLED: Final = "melody_exit_enabled"
CONF_MELODY_EXIT_OFFSET_MIN: Final = "melody_exit_offset_min"
CONF_MELODY_EXIT_FILE: Final = "melody_exit_file"

AWAY_ON_ENTRY: Final = "on_entry"
AWAY_ON_DECISION: Final = "on_decision"

# Zone options (spec section 5.3).
ZONE_MODE_SCHEDULE: Final = "schedule"
ZONE_MODE_ALWAYS_ON: Final = "always_on"
ENTRY_FOLLOW_DIAL: Final = "follow_dial"

POLICY_SAFE: Final = "safe"
POLICY_HOME: Final = "home"
POLICY_AWAY: Final = "away"

# A cycle is latched this long before the "are we home?" question (spec section 5.7).
LATCH_LEAD_HOURS: Final = 48
# How long the log keeps entries (ring buffer, spec section 14.4).
LOG_MAX_ENTRIES: Final = 500
# How often the watchdog re-evaluates the state (spec section 6.1).
WATCHDOG_INTERVAL_SECONDS: Final = 60

DEFAULT_SETTINGS: Final[dict[str, Any]] = {
    CONF_ASK_HOURS_BEFORE: 3,
    CONF_CHECKLIST_MINUTES_BEFORE: 30,
    CONF_ENTRY_OFFSET_MIN: 0,
    CONF_EXIT_OFFSET_MIN: 0,
    CONF_NO_ANSWER_POLICY: POLICY_SAFE,
    CONF_AWAY_CONFIRM_MINUTES: 15,
    CONF_RESTART_POLICY: "keep",
    CONF_DRY_RUN: False,
    CONF_QUIET_DURING_SHABBAT: True,
    CONF_ENTRY_FAILURE_ALERT: "all",  # "all" | "failed" (not unavailable devices) | "off"
    CONF_RESET_CHECKLIST_ON_EXIT: True,
    CONF_PREFLIGHT_MINUTES_BEFORE: 60,
    CONF_AWAY_OFF_ALL_LIGHTS: True,
    CONF_AWAY_LIGHTS_EXCLUDE: [],
    CONF_AWAY_TIMING: AWAY_ON_ENTRY,
    CONF_SUSPEND_AUTOMATIONS: [],
    CONF_PANEL_VIEW: True,
    CONF_PANEL_SETTINGS: True,
    CONF_MELODY_PLAYERS: [],
    CONF_MELODY_VOLUME: 0,
    CONF_MELODY_ENTRY_ENABLED: False,
    CONF_MELODY_ENTRY_OFFSET_MIN: 0,
    CONF_MELODY_ENTRY_FILE: "",
    CONF_MELODY_EXIT_ENABLED: False,
    CONF_MELODY_EXIT_OFFSET_MIN: 0,
    CONF_MELODY_EXIT_FILE: "",
}

# Translation keys of the Home Assistant ``jewish_calendar`` entities we read.
JC_PLATFORM: Final = "jewish_calendar"
JC_KEY_CANDLE_LIGHTING: Final = "upcoming_candle_lighting"
JC_KEY_HAVDALAH: Final = "upcoming_havdalah"
JC_KEY_ISSUR_MELACHA: Final = "issur_melacha_in_effect"
