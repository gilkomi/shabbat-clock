import { HELP_TOPICS } from "../src/help-topics.ts";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { _useDictionaries, t } from "../src/i18n.ts";

const read = (name: string): Record<string, string> =>
  JSON.parse(readFileSync(new URL(`../translations/${name}.json`, import.meta.url), "utf8"));
const en = read("en");
const he = read("he");

const sources = readdirSync(new URL("../src/", import.meta.url))
  .filter((f) => f.endsWith(".ts"))
  .map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8"))
  .join("\n");

/** Every literal key used with t("...") or t(`...`) without placeholders in the key. */
const literal = new Set<string>();
for (const match of sources.matchAll(/\bt\(\s*["'`]([a-z_.A-Z0-9]+)["'`]/g)) literal.add(match[1]);

/** Keys built at run time: the sets of values that can fill them. */
const dynamic: Record<string, string[]> = {
  "plan.": ["unknown", "home", "away"],
  "phase.": ["idle", "asking", "decided_home", "decided_away", "checklist", "active", "waiting_exit"],
  "presence.": ["home", "away", "unknown"],
  "device.mode.": ["schedule", "always", "entry_only"],
  "device.opt.": ["off", "leave", "none", "set", "follow_windows"],
  "preset.": ["allOn", "allOff", "invert", "offNight", "eveningUntilMidnight"],
  "safety.": ["none", "motion", "heating", "water", "access"],
  "adapter.": ["onoff", "fan", "climate", "cover", "media", "activation", "cycle"],
  "cycle.op.": ["state", "in", "not_in", "above", "below"],
  "cycle.status.": ["waiting", "sent", "running", "finished", "missed", "dry_run"],
  "cycle.problem.": ["no_windows", "no_ready", "number", "value"],
  "help.": [...HELP_TOPICS],
  "tab.": ["clocks", "zones", "display", "phones", "devices", "away", "checklist", "users", "general", "diagnostics"],
  "role.": ["admin", "member", "viewer", "none"],
  "zone.entry.": ["follow_dial", "on", "off"],
  "zone.exit.": ["none", "on", "off"],
  "zone.skip.": ["off", "none"],
  "general.policy.": ["safe", "home", "away"],
  "general.restart.": ["keep", "reapply"],
  "general.entry_alert.": ["all", "failed", "off"],
  "away.timing.": ["on_entry", "on_decision"],
  "preflight.": [
    "lights_unavailable", "phone_unreachable", "phone_no_notify", "calendar_unknown",
    "dry_run_on", "automation_missing", "room_missing", "issues_open", "nothing_configured",
  ],
  "field.": [
    "on", "percentage", "preset_mode", "hvac_mode", "temperature", "target_temp_low",
    "target_temp_high", "fan_mode", "swing_mode", "state", "position", "tilt_position", "activate",
  ],
};
const displayKeys = ["zero.top", "zero.bottom", "direction.cw", "direction.ccw", "grid_minutes.15", "grid_minutes.30"];
const generalKeys = [
  "ask_hours_before", "checklist_minutes_before", "preflight_minutes_before",
  "entry_offset_min", "exit_offset_min", "away_confirm_minutes",
];

const needed = new Set<string>(literal);
for (const [prefix, values] of Object.entries(dynamic)) for (const v of values) needed.add(prefix + v);
for (const key of ["on", "activate"]) for (const v of ["true", "false"]) needed.add(`field.${key}.${v}`);
needed.add("order.zone");
needed.add("order.device"); // chosen with a ternary
needed.add("device.add_lead");
needed.add("device.add_exit"); // chosen with a ternary in tab-devices.ts
for (const key of ["add_step", "value", "values", "option"]) needed.add(`cycle.${key}`); // chosen with a ternary or passed as an argument
for (const key of displayKeys) needed.add(`display.${key}`);
for (const key of generalKeys) needed.add(`general.${key}`);
for (const cls of dynamic["safety."]) needed.add(`safety.${cls}.help`);

test("every key the pages use exists in English and Hebrew", () => {
  const missing = [...needed].filter((key) => !(key in en) || !(key in he));
  assert.deepEqual(missing, []);
});

test("the two languages have exactly the same keys", () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(he).sort());
});

test("placeholders match in every language", () => {
  const holders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const key of Object.keys(en)) assert.deepEqual(holders(he[key]), holders(en[key]), key);
});

test("t() falls back to English and then to the key, and fills placeholders", () => {
  _useDictionaries({ a: "שלום {name}" }, { a: "Hello {name}", b: "Only English" });
  assert.equal(t("a", { name: "Gil" }), "שלום Gil");
  assert.equal(t("b"), "Only English");
  assert.equal(t("nope"), "nope");
  assert.equal(t("a"), "שלום {name}");
});

test("no key is left in the table without being used", () => {
  const unused = Object.keys(en).filter((key) => !needed.has(key));
  assert.deepEqual(unused, []);
});
