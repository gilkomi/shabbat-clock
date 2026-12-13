import assert from "node:assert/strict";
import test from "node:test";
import { groupClocks, type ClockRow } from "../src/clocks-list.ts";

const row = (over: Partial<ClockRow>): ClockRow => ({
  kind: "device",
  id: "x",
  name: "x",
  enabled: true,
  type: "onoff",
  rooms: [],
  sub: "",
  ...over,
});

const rows: ClockRow[] = [
  row({ kind: "zone", id: "z1", name: "Balcony", type: "lights", rooms: ["Balcony"] }),
  row({ kind: "zone", id: "z2", name: "Center", type: "lights", rooms: ["Living", "Kitchen"] }),
  row({ id: "d1", name: "AC", type: "climate", rooms: ["Living"] }),
  row({ id: "d2", name: "Shutter", type: "cover", rooms: ["Bedroom"] }),
  row({ id: "d3", name: "Dishwasher", type: "cycle", rooms: [] }),
];

test("by type: lights first, then the devices in a fixed order", () => {
  assert.deepEqual(groupClocks(rows, "type").map((g) => g.type), ["lights", "climate", "cover", "cycle"]);
});

test("by room: a zone shows under each of its rooms, and clocks without a room go last", () => {
  const groups = groupClocks(rows, "room");
  assert.deepEqual(groups.map((g) => g.room ?? "other"), ["Balcony", "Bedroom", "Kitchen", "Living", "other"]);
  assert.deepEqual(groups.find((g) => g.room === "Living")!.rows.map((r) => r.name), ["AC", "Center"]);
  assert.deepEqual(groups.at(-1)!.rows.map((r) => r.name), ["Dishwasher"]);
});
