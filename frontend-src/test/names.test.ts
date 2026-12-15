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
