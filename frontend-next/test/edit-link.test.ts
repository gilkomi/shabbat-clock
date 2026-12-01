import assert from "node:assert/strict";
import { test } from "node:test";
import { editUrl, parseEdit } from "../src/edit-link.ts";

test("the edit address round-trips", () => {
  assert.equal(editUrl("zone", "mrpst"), "/shabbat-clock-settings-next?edit=zone:mrpst");
  assert.deepEqual(parseEdit("?edit=device:ac_2"), { kind: "device", id: "ac_2" });
  const search = "?" + editUrl("zone", "a b").split("?")[1];
  assert.deepEqual(parseEdit(search), { kind: "zone", id: "a b" });
});

test("anything else is ignored", () => {
  assert.equal(parseEdit(""), null);
  assert.equal(parseEdit("?edit=light:x"), null);
  assert.equal(parseEdit("?edit=zone:"), null);
  assert.equal(parseEdit("?other=1"), null);
});
