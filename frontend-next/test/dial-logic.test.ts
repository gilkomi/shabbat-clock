import assert from "node:assert/strict";
import { test } from "node:test";
import {
  angleSlot,
  coarse,
  arcPath,
  formatHHMM,
  minuteOfDay,
  onCount,
  PRESETS,
  parseHHMM,
  pinsToRanges,
  pointAngle,
  rangesToPins,
  slotAngle,
  slotsBetween,
  SLOTS,
} from "../src/dial-logic.ts";

test("times parse and format", () => {
  assert.equal(parseHHMM("17:30"), 1050);
  assert.equal(parseHHMM("24:00"), 1440);
  assert.equal(formatHHMM(1050), "17:30");
  assert.equal(formatHHMM(1440), "00:00");
  assert.throws(() => parseHHMM("25:00"));
  assert.throws(() => parseHHMM("12:75"));
  assert.throws(() => parseHHMM("noon"));
});

test("ranges become pins and back, like the server does", () => {
  const ranges = [{ from: "17:00", to: "01:00" }];
  const pins = rangesToPins(ranges);
  assert.equal(onCount(pins), 32); // eight hours
  assert.equal(pins[68], true); // 17:00
  assert.equal(pins[4], false); // 01:00
  assert.deepEqual(pinsToRanges(pins), ranges);
});

test("a full day and an empty day", () => {
  assert.deepEqual(pinsToRanges(rangesToPins([{ from: "00:00", to: "24:00" }])), [
    { from: "00:00", to: "24:00" },
  ]);
  assert.deepEqual(pinsToRanges(rangesToPins([])), []);
});

test("times are rounded to the nearest pin", () => {
  assert.deepEqual(pinsToRanges(rangesToPins([{ from: "09:05", to: "10:10" }])), [
    { from: "09:00", to: "10:15" },
  ]);
});

test("every pattern survives a round trip", () => {
  let seed = 7;
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let n = 0; n < 200; n++) {
    const pins = Array.from({ length: SLOTS }, () => random() > 0.5);
    assert.deepEqual(rangesToPins(pinsToRanges(pins)), pins);
  }
});

test("angles and slots are inverses for every display setting", () => {
  for (const zero of ["top", "bottom"] as const) {
    for (const direction of ["cw", "ccw"] as const) {
      const display = { zero, direction, grid_minutes: 15 as const };
      for (let slot = 0; slot < SLOTS; slot++) {
        assert.equal(angleSlot(slotAngle(slot, display), display), slot);
      }
    }
  }
});

test("midnight is at the top by default and runs clockwise", () => {
  assert.ok(Math.abs(slotAngle(0) - 1.875) < 1e-9);
  assert.ok(Math.abs(slotAngle(24) - 90 - 1.875) < 1e-9); // 06:00 on the right
  const bottom = { zero: "bottom" as const, direction: "cw" as const, grid_minutes: 15 as const };
  assert.ok(Math.abs(slotAngle(0, bottom) - 181.875) < 1e-9);
});

test("point angles", () => {
  assert.equal(pointAngle(0, -10), 0); // straight up
  assert.equal(Math.round(pointAngle(10, 0)), 90);
  assert.equal(Math.round(pointAngle(0, 10)), 180);
  assert.equal(Math.round(pointAngle(-10, 0)), 270);
});

test("a fast drag fills the gap the short way round, even over midnight", () => {
  assert.deepEqual(slotsBetween(3, 6), [4, 5, 6]);
  assert.deepEqual(slotsBetween(94, 1), [95, 0, 1]);
  assert.deepEqual(slotsBetween(1, 94), [0, 95, 94]);
  assert.deepEqual(slotsBetween(5, 5), [5]);
});

test("presets", () => {
  const pins = rangesToPins([{ from: "17:00", to: "23:00" }]);
  assert.equal(onCount(PRESETS.allOn(pins)), SLOTS);
  assert.equal(onCount(PRESETS.allOff(pins)), 0);
  assert.equal(onCount(PRESETS.invert(pins)), SLOTS - 24);
  assert.deepEqual(pinsToRanges(PRESETS.offNight(pins)), [{ from: "09:00", to: "01:00" }]);
  assert.deepEqual(pinsToRanges(PRESETS.eveningUntilMidnight(pins)), [
    { from: "17:00", to: "00:00" },
  ]);
});

test("the minute of day follows the given time zone, not the browser", () => {
  const moment = new Date("2026-10-30T14:35:00Z");
  assert.equal(minuteOfDay(moment, "Asia/Jerusalem"), 16 * 60 + 35);
  assert.equal(minuteOfDay(moment, "UTC"), 14 * 60 + 35);
  assert.equal(minuteOfDay(new Date("2026-10-30T22:30:00Z"), "Asia/Jerusalem"), 30); // after midnight
});

test("arcs are valid svg paths", () => {
  const path = arcPath(17 * 60, 24 * 60, 90);
  assert.match(path, /^M [\d.]+ [\d.]+ A 90 90 0 [01] 1 [\d.]+ [\d.]+$/);
  const reversed = arcPath(0, 6 * 60, 90, { zero: "top", direction: "ccw", grid_minutes: 15 });
  assert.match(reversed, / 0 0 0 /);
});


test("a 30 minute grid paints whole half hours", () => {
  assert.deepEqual(coarse([5]).sort((a, b) => a - b), [4, 5]);
  assert.deepEqual(coarse([4, 5, 6]).sort((a, b) => a - b), [4, 5, 6, 7]);
  assert.deepEqual(coarse([95]).sort((a, b) => a - b), [94, 95]);
});
