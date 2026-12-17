import assert from "node:assert/strict";
import { test } from "node:test";
import { friendlyName } from "../src/names.ts";

const states = { "light.kitchen": { attributes: { friendly_name: "Kitchen lamp" } }, "light.bare": { attributes: {} } };

test("an entity id becomes its friendly name", () => {
  assert.equal(friendlyName(states, "light.kitchen"), "Kitchen lamp");
});

test("anything else is left exactly as it is", () => {
  assert.equal(friendlyName(states, "light.bare"), "light.bare");
  assert.equal(friendlyName(states, "light.unknown"), "light.unknown");
  assert.equal(friendlyName(states, "Living room"), "Living room");
  assert.equal(friendlyName(undefined, "light.kitchen"), "light.kitchen");
});

import { logDetails } from "../src/names.ts";

test("a log entry shows a user's name instead of the user's id", () => {
  const entry = { ts: "2026-12-14T13:24:06Z", event: "device_saved", device: "climate_ac", by: "c51e00b9661f437b" };
  assert.equal(logDetails(entry, { c51e00b9661f437b: "Gil" }), "device=climate_ac by=Gil");
  assert.equal(logDetails(entry, {}), "device=climate_ac by=c51e00b9661f437b");
  assert.equal(logDetails({ event: "x", list: ["a"] }, {}), 'list=["a"]');
});
