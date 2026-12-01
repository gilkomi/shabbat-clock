import assert from "node:assert/strict";
import { test } from "node:test";
import {
  adapterOf,
  cleanSettings,
  defaultSettings,
  describeSettings,
  fieldsFor,
} from "../src/device-fields.ts";

test("the adapter follows the entity kind", () => {
  assert.equal(adapterOf("climate.salon"), "climate");
  assert.equal(adapterOf("cover.shutter"), "cover");
  assert.equal(adapterOf("switch.plug"), "onoff");
  assert.equal(adapterOf("script.close_up"), "activation");
  assert.equal(adapterOf("siren.alarm"), null);
  assert.equal(adapterOf(null), null);
});

test("climate fields come from what the entity reports", () => {
  const fields = fieldsFor("climate", {
    hvac_modes: ["off", "cool"],
    min_temp: 16,
    max_temp: 30,
    fan_modes: ["low", "high"],
  });
  const keys = fields.map((f) => f.key);
  assert.deepEqual(keys, ["hvac_mode", "temperature", "fan_mode"]);
  assert.deepEqual(fields[0].options, ["off", "cool"]);
  assert.equal(fields[1].min, 16);
});

test("a thermostat with two targets gets a low and a high field", () => {
  const keys = fieldsFor("climate", { target_temp_low: 18, target_temp_high: 24 }).map((f) => f.key);
  assert.deepEqual(keys, ["hvac_mode", "target_temp_low", "target_temp_high"]);
});

test("a fan without presets has no preset field", () => {
  assert.deepEqual(fieldsFor("fan", {}).map((f) => f.key), ["on", "percentage"]);
  assert.deepEqual(
    fieldsFor("fan", { preset_modes: ["breeze"] }).map((f) => f.key),
    ["on", "percentage", "preset_mode"],
  );
});

test("new windows start with sensible settings", () => {
  assert.deepEqual(defaultSettings("onoff"), { on: true });
  assert.deepEqual(defaultSettings("media"), { on: false });
  assert.deepEqual(defaultSettings("cover"), { state: "closed" });
  assert.deepEqual(defaultSettings("climate", { hvac_modes: ["off", "heat"], min_temp: 16, max_temp: 30 }), {
    hvac_mode: "heat",
    temperature: 23,
  });
});

test("empty values and conflicting keys are dropped", () => {
  assert.deepEqual(cleanSettings("climate", { hvac_mode: "cool", temperature: NaN, fan_mode: "" }), {
    hvac_mode: "cool",
  });
  assert.deepEqual(cleanSettings("cover", { state: "closed", position: 40 }), { position: 40 });
  assert.deepEqual(cleanSettings("climate", { temperature: 24, target_temp_low: 20, target_temp_high: 26 }), {
    target_temp_low: 20,
    target_temp_high: 26,
  });
});

test("settings are described briefly", () => {
  assert.equal(describeSettings({ hvac_mode: "cool", temperature: 24, fan_mode: "low" }), "cool 24° low");
  assert.equal(describeSettings({ position: 40 }), "40%");
  assert.equal(describeSettings({ on: false }), "off");
});
