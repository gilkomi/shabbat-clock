import assert from "node:assert/strict";
import { test } from "node:test";
import { filterOptions, normalize, type Option } from "../src/option-filter.ts";

const options: Option[] = [
  { id: "1", name: "Shabbat - Pre-Check", sub: "automation.shabbat_pre_check" },
  { id: "2", name: "סנכרון אור בשירותים", sub: "automation.snkrvn_vr_bshyrvtym" },
  { id: "3", name: "Solar Boiler Protection", sub: "automation.solar_boiler_protection" },
  { id: "4", name: "Dolphin Auto Reload", sub: "automation.dolphin_auto_reload" },
];

test("an empty search lists everything that is not chosen yet", () => {
  assert.deepEqual(filterOptions(options, "").map((o) => o.id), ["1", "2", "3", "4"]);
  assert.deepEqual(filterOptions(options, "", ["2", "4"]).map((o) => o.id), ["1", "3"]);
});

test("every word must match, in the name or in the entity id", () => {
  assert.deepEqual(filterOptions(options, "boiler solar").map((o) => o.id), ["3"]);
  assert.deepEqual(filterOptions(options, "pre_check").map((o) => o.id), ["1"]);
  assert.deepEqual(filterOptions(options, "zzz"), []);
});

test("case, dashes and underscores do not matter", () => {
  assert.deepEqual(filterOptions(options, "SHABBAT pre-check").map((o) => o.id), ["1"]);
  assert.equal(normalize("Toilet_Sync-Light"), "toilet sync light");
});

test("Hebrew names are found", () => {
  assert.deepEqual(filterOptions(options, "אור").map((o) => o.id), ["2"]);
  assert.deepEqual(filterOptions(options, "שירותים").map((o) => o.id), ["2"]);
});

test("names that start with the search come first", () => {
  const list: Option[] = [
    { id: "a", name: "Evening shabbat lights" },
    { id: "b", name: "Shabbat start" },
  ];
  assert.deepEqual(filterOptions(list, "shabbat").map((o) => o.id), ["b", "a"]);
});
