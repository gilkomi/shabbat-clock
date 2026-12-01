import assert from "node:assert/strict";
import { test } from "node:test";
import { countdown, formatWhen } from "../src/when.ts";

test("a moment is shown in the Home Assistant time zone", () => {
  const entry = "2026-11-06T14:29:00Z";
  assert.match(formatWhen(entry, "Asia/Jerusalem", "en"), /Friday.*16:29/);
  assert.match(formatWhen(entry, "UTC", "en"), /Friday.*14:29/);
  assert.match(formatWhen(entry, "Asia/Jerusalem", "he"), /16:29/);
  assert.match(formatWhen("2026-11-07T22:30:00Z", "Asia/Jerusalem", "en"), /Sunday.*00:30/);
});

test("the countdown uses days, then hours, then minutes", () => {
  const target = "2026-11-06T14:29:00Z";
  assert.equal(countdown("2026-11-03T14:29:00Z", target, "en"), "in 3 days");
  assert.equal(countdown("2026-11-06T09:29:00Z", target, "en"), "in 5 hours");
  assert.equal(countdown("2026-11-06T14:09:00Z", target, "en"), "in 20 minutes");
  assert.equal(countdown("2026-11-06T14:30:00Z", target, "en"), "");
  assert.match(countdown("2026-11-03T14:29:00Z", target, "he"), /3/);
});

import { hebrewDate, hebrewNumeral } from "../src/when.ts";

test("Hebrew numerals", () => {
  assert.equal(hebrewNumeral(5), "ה׳");
  assert.equal(hebrewNumeral(15), "ט״ו");
  assert.equal(hebrewNumeral(16), "ט״ז");
  assert.equal(hebrewNumeral(26), "כ״ו");
  assert.equal(hebrewNumeral(30), "ל׳");
  assert.equal(hebrewNumeral(11), "י״א");
});

test("the Hebrew date follows the time zone and the evening", () => {
  // Shabbat candle lighting, Friday 6 Nov 2026 = 26 Cheshvan
  assert.equal(hebrewDate("2026-11-06T14:29:00Z", "Asia/Jerusalem", "he"), "כ״ו בחשוון");
  assert.equal(hebrewDate("2026-11-06T14:29:00Z", "Asia/Jerusalem", "en"), "26 Heshvan");
  // the end of Shabbat is after nightfall: the Jewish day has already turned
  assert.equal(hebrewDate("2026-11-07T15:24:00Z", "Asia/Jerusalem", "he", true), "כ״ח בחשוון");
  // just after local midnight is still the civil day in the Home Assistant zone, not UTC
  assert.equal(hebrewDate("2026-11-06T22:30:00Z", "Asia/Jerusalem", "he"), "כ״ז בחשוון");
});
