import assert from "node:assert/strict";
import { test } from "node:test";
import { idOf, kindOf, moveKey, setHidden, visibleKeys } from "../src/order.ts";

const order = ["zone:a", "zone:b", "device:c", "zone:d"];

test("a clock moves one place at a time and stops at the ends", () => {
  assert.deepEqual(moveKey(order, "zone:b", -1), ["zone:b", "zone:a", "device:c", "zone:d"]);
  assert.deepEqual(moveKey(order, "zone:b", 1), ["zone:a", "device:c", "zone:b", "zone:d"]);
  assert.deepEqual(moveKey(order, "zone:a", -1), order);
  assert.deepEqual(moveKey(order, "zone:d", 1), order);
  assert.deepEqual(moveKey(order, "zone:ghost", 1), order);
});

test("moving never changes the original list", () => {
  const copy = [...order];
  moveKey(order, "zone:a", 1);
  assert.deepEqual(order, copy);
});

test("hiding and showing a clock", () => {
  assert.deepEqual(setHidden([], "zone:a", true), ["zone:a"]);
  assert.deepEqual(setHidden(["zone:a"], "zone:a", true), ["zone:a"]);
  assert.deepEqual(setHidden(["zone:a", "zone:b"], "zone:a", false), ["zone:b"]);
});

test("hidden clocks are left out unless the page is being arranged", () => {
  assert.deepEqual(visibleKeys(order, ["zone:b", "zone:d"], false), ["zone:a", "device:c"]);
  assert.deepEqual(visibleKeys(order, ["zone:b"], true), order);
});

test("keys are split into a kind and an id", () => {
  assert.equal(kindOf("device:ac_2"), "device");
  assert.equal(kindOf("zone:main"), "zone");
  assert.equal(idOf("device:ac:2"), "ac:2");
});
