import { test } from "node:test";
import assert from "node:assert/strict";
import { stripOrigin, stripPosition, stripSegments, stripTicks } from "../src/strip.ts";

const near = (actual: number, expected: number): void =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test("the strip starts on the full hour before the start of Shabbat", () => {
  assert.equal(stripOrigin(16 * 60 + 35), 16 * 60);
  assert.equal(stripOrigin(null), 0);
});

test("a range inside the strip is one segment", () => {
  const segs = stripSegments([{ from: "18:00", to: "21:00" }], 16 * 60);
  assert.equal(segs.length, 1);
  near(segs[0].start, (2 / 24) * 100);
  near(segs[0].width, (3 / 24) * 100);
});

test("a range across midnight stays one segment while the strip runs past midnight", () => {
  const segs = stripSegments([{ from: "17:00", to: "01:00" }], 16 * 60);
  assert.equal(segs.length, 1);
  near(segs[0].width, (8 / 24) * 100);
});

test("a range that crosses the end of the strip is cut in two", () => {
  const segs = stripSegments([{ from: "15:00", to: "17:00" }], 16 * 60);
  assert.equal(segs.length, 2);
  near(segs[0].start, (23 / 24) * 100);
  near(segs[1].start, 0);
  near(segs[0].width + segs[1].width, (2 / 24) * 100);
});

test("the whole day fills the strip, an empty range draws nothing", () => {
  const all = stripSegments([{ from: "00:00", to: "24:00" }], 16 * 60);
  near(all.reduce((sum, s) => sum + s.width, 0), 100);
  assert.deepEqual(stripSegments([{ from: "10:00", to: "10:00" }], 0), []);
});

test("positions wrap and the ticks are every six hours", () => {
  near(stripPosition(16 * 60, 16 * 60), 0);
  near(stripPosition(4 * 60, 16 * 60), 50);
  assert.deepEqual(stripTicks(16 * 60).map((t) => t.label), ["16", "22", "04", "10"]);
});
