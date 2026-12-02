import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTimeline, dayParts, hourTicks, isMultiDay, percent, skyStops, stripSegments } from "../src/strip.ts";

const near = (actual: number, expected: number): void =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
const H = 60;

// Friday 16:35 to Saturday 17:29: 24 hours 54 minutes
const shabbat = buildTimeline(16 * H + 35, 24 * H + 54);
// Rosh Hashana: Wednesday 18:10 to Friday 19:05, two days
const holiday = buildTimeline(18 * H + 10, 48 * H + 55);

test("the strip starts on the full hour before candle lighting and ends on a full hour after the exit", () => {
  assert.equal(shabbat.origin, 16 * H);
  assert.equal(shabbat.entry, 35);
  assert.equal(shabbat.total, 26 * H);
  assert.equal(holiday.origin, 18 * H);
  assert.equal(holiday.total, 50 * H);
});

test("a block never draws shorter than a day, and a missing time still gives a day", () => {
  assert.equal(buildTimeline(16 * H, 5 * H).total, 24 * H);
  assert.equal(buildTimeline(null, null).origin, 0);
});

test("a night range is one bar inside the block", () => {
  const segs = stripSegments([{ from: "17:00", to: "01:00" }], shabbat);
  assert.equal(segs.length, 2); // Friday night 17:00-01:00, and again Saturday 17:00 up to the exit
  near(segs[0].start, ((1 * H) / shabbat.total) * 100);
  near(segs[0].width, ((8 * H) / shabbat.total) * 100);
});

test("nothing is drawn before candle lighting or after the exit", () => {
  const segs = stripSegments([{ from: "00:00", to: "24:00" }], shabbat);
  assert.equal(segs.length, 1);
  near(segs[0].start, (35 / shabbat.total) * 100);
  near(segs[0].start + segs[0].width, ((24 * H + 54 + 35) / shabbat.total) * 100);
});

test("a holiday of two days repeats the daily pattern on each day", () => {
  const segs = stripSegments([{ from: "19:00", to: "23:00" }], holiday);
  assert.equal(segs.length, 3); // Wednesday, Thursday and Friday evening
  near(segs[1].start - segs[0].start, ((24 * H) / holiday.total) * 100);
  near(segs[2].start - segs[1].start, ((24 * H) / holiday.total) * 100);
});

test("a range across midnight is not cut at midnight", () => {
  const segs = stripSegments([{ from: "22:00", to: "02:00" }], holiday);
  near(segs[0].width, ((4 * H) / holiday.total) * 100);
});

test("an empty range draws nothing", () => {
  assert.deepEqual(stripSegments([{ from: "10:00", to: "10:00" }], shabbat), []);
});

test("the calendar days of a block", () => {
  // Friday 16:00 to Saturday 18:00: Friday night, then Saturday
  assert.deepEqual(dayParts(shabbat), [{ from: 0, to: 8 * H }, { from: 8 * H, to: 26 * H }]);
  // Wednesday 18:00 for 50 hours: Wed, Thu, Fri, and Friday's first hours
  assert.equal(dayParts(holiday).length, 3);
  assert.equal(dayParts(holiday)[0].to, 6 * H);
});

test("a plain Shabbat is one block, a holiday of two days is more", () => {
  assert.equal(isMultiDay(shabbat), false);
  assert.equal(isMultiDay(holiday), true);
});

test("positions stay inside the strip and the hour labels are every six hours", () => {
  assert.equal(percent(shabbat, -10), 0);
  assert.equal(percent(shabbat, 99999), 100);
  assert.deepEqual(hourTicks(shabbat).map((t) => t.label), ["16", "22", "04", "10", "16"]);
});

test("the sky of a Shabbat is dusk, night, dawn, day and dusk again", () => {
  // sunrise 06:20, sunset 16:53: Friday 16:00 is still day
  const stops = skyStops(shabbat, 6 * H + 20, 16 * H + 53);
  assert.equal(stops[0].tone, "day");
  assert.deepEqual([...new Set(stops.map((s) => s.tone))], ["day", "night"]);
  const changes = stops.filter((s, i) => i > 0 && s.tone !== stops[i - 1].tone);
  assert.equal(changes.length, 3); // sunset, sunrise, sunset
  // the first change is the Friday sunset, 53 minutes after the strip starts
  near(changes[0].at, ((53 + 20) / shabbat.total) * 100);
});

test("a strip that starts at night starts with the night tone, and the stops stay in order", () => {
  const night = skyStops(buildTimeline(20 * H, 30 * H), 6 * H, 17 * H);
  assert.equal(night[0].tone, "night");
  for (let i = 1; i < night.length; i++) assert.ok(night[i].at >= night[i - 1].at);
  assert.equal(night.at(-1)!.at, 100);
});

test("a holiday has a sunrise and a sunset for each of its days", () => {
  const stops = skyStops(holiday, 6 * H + 20, 16 * H + 53);
  const changes = stops.filter((s, i) => i > 0 && s.tone !== stops[i - 1].tone);
  assert.equal(changes.length, 4); // it starts at night after sunset: sunrise, sunset, sunrise, sunset
});
