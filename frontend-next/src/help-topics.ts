// Every setting that has a "?" next to it. The text of a topic is the translation key `help.<topic>`.
// One list, so a test can check that each topic has its text in both languages.

export const HELP_TOPICS = [
  "group_by",
  "ask_hours_before",
  "checklist_minutes_before",
  "preflight_minutes_before",
  "entry_offset_min",
  "exit_offset_min",
  "away_confirm_minutes",
  "no_answer_policy",
  "restart_policy",
  "quiet",
  "suspend_automations",
  "melody_devices",
  "melody_volume",
  "melody_enabled",
  "melody_when",
  "melody_file",
  "zone_mode",
  "zone_entry",
  "zone_exit",
  "zone_skip",
  "device_mode",
  "device_outside",
  "device_entry",
  "device_exit",
  "device_away",
  "device_skip",
  "device_guard",
  "device_suspend_windows",
  "device_idle",
] as const;

export type HelpTopic = (typeof HELP_TOPICS)[number];
