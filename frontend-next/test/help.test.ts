import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { HELP_TOPICS } from "../src/help-topics.ts";

const en = JSON.parse(readFileSync(new URL("../translations/en.json", import.meta.url), "utf8"));
const he = JSON.parse(readFileSync(new URL("../translations/he.json", import.meta.url), "utf8"));
const sources = readdirSync(new URL("../src/", import.meta.url))
  .filter((f) => f.endsWith(".ts"))
  .map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8"))
  .join("\n");

test("every help topic has its text in English and Hebrew", () => {
  for (const topic of HELP_TOPICS) {
    assert.ok(en[`help.${topic}`], `en help.${topic}`);
    assert.ok(he[`help.${topic}`], `he help.${topic}`);
  }
});

test("every help icon in the code names a real topic, and every topic is shown somewhere", () => {
  const written = [...sources.matchAll(/topic="([a-z_]+)"/g)].map((m) => m[1]);
  for (const topic of written) assert.ok((HELP_TOPICS as readonly string[]).includes(topic), `unknown topic ${topic}`);
  // topics fed from a table (the numbers of the general tab, the behaviours of a device)
  const viaTables = new Set([
    "ask_hours_before", "checklist_minutes_before", "preflight_minutes_before", "entry_offset_min", "exit_offset_min",
    "away_confirm_minutes", "device_outside", "device_entry", "device_exit", "device_away", "device_skip",
  ]);
  for (const topic of HELP_TOPICS) assert.ok(written.includes(topic) || viaTables.has(topic), `topic ${topic} is not shown anywhere`);
});

test("placeholders in help texts match between the languages", () => {
  for (const topic of HELP_TOPICS) {
    const holders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(holders(he[`help.${topic}`]), holders(en[`help.${topic}`]));
  }
});
