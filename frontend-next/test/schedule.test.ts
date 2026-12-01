import assert from "node:assert/strict";
import { test } from "node:test";
import { containsMinute, deviceSchedule, zoneSchedule } from "../src/schedule.ts";

const at = (h: number, m = 0) => h * 60 + m;

test("a range contains the moments from its start up to, not including, its end", () => {
  assert.equal(containsMinute("17:00", "23:00", at(17)), true);
  assert.equal(containsMinute("17:00", "23:00", at(22, 59)), true);
  assert.equal(containsMinute("17:00", "23:00", at(23)), false);
  assert.equal(containsMinute("17:00", "23:00", at(16, 59)), false);
});

test("a range may pass midnight, and a whole day contains everything", () => {
  assert.equal(containsMinute("17:00", "01:00", at(23)), true);
  assert.equal(containsMinute("17:00", "01:00", at(0, 30)), true);
  assert.equal(containsMinute("17:00", "01:00", at(1)), false);
  assert.equal(containsMinute("17:00", "01:00", at(12)), false);
  assert.equal(containsMinute("00:00", "24:00", at(3)), true);
});

test("a zone's ranges are sorted and the current one is marked", () => {
  const list = zoneSchedule(
    [{ from: "17:00", to: "01:00" }, { from: "08:00", to: "10:00" }],
    at(9),
  );
  assert.deepEqual(list.map((i) => [i.from, i.current]), [["08:00", true], ["17:00", false]]);
});

test("a device's windows are in time order but keep the colour of their arc", () => {
  const windows = [
    { id: "a", from: "22:00", to: "09:00", settings: { fan: "low" } },
    { id: "b", from: "11:00", to: "17:00", settings: { fan: "medium" } },
  ];
  const list = deviceSchedule(windows, (s) => String(s.fan), "b", ["red", "blue"]);
  assert.deepEqual(list.map((i) => [i.from, i.text, i.current, i.color]), [
    ["11:00", "medium", true, "blue"],
    ["22:00", "low", false, "red"],
  ]);
});
