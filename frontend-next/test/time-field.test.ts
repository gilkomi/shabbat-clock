import { test } from "node:test";
import assert from "node:assert/strict";
import { joinTime, minuteChoices, splitTime } from "../src/time-field.ts";

test("a time splits into hour and minute, and 24:00 is midnight", () => {
  assert.deepEqual(splitTime("17:30"), { hour: 17, minute: 30 });
  assert.deepEqual(splitTime("24:00"), { hour: 0, minute: 0 });
  assert.deepEqual(splitTime(""), { hour: 0, minute: 0 });
});

test("a time is always written with two digits", () => {
  assert.equal(joinTime(5, 0), "05:00");
  assert.equal(joinTime(23, 45), "23:45");
});

test("minutes are every five, and an odd stored value stays selectable", () => {
  assert.equal(minuteChoices(0).length, 12);
  const odd = minuteChoices(37);
  assert.ok(odd.includes(37));
  assert.deepEqual(odd, [...odd].sort((a, b) => a - b));
});
