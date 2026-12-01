import assert from "node:assert/strict";
import { test } from "node:test";
import {
  actionsFor,
  canStartCycle,
  cycleFromServer,
  cycleProblems,
  cycleToServer,
  emptyCycle,
  needsProgram,
  programOptions,
} from "../src/cycle-fields.ts";

test("a cycle goes to the server and comes back the same", () => {
  const server = {
    prepare_steps: [
      { entity: "switch.dw_power", action: "turn_on", data: {}, verify: { entity: "switch.dw_power", state: "on", timeout_seconds: 20 } },
      { entity: "select.dw_program", action: "select_option", data: { option: "{{program}}" } },
    ],
    ready_when: [
      { entity: "binary_sensor.door", state: "off", label: "door_closed" },
      { entity: "sensor.status", not_in: ["running", "pause"] },
    ],
    started_when: { entity: "sensor.status", in: ["running"], timeout_minutes: 5 },
    finished_when: { entity: "sensor.watts", below: 5, stable_minutes: 10 },
    after_finish_steps: [],
    retry_every_minutes: 10,
    max_starts_per_shabbat: 2,
    max_runtime_minutes: 240,
  };
  const form = cycleFromServer(server);
  assert.equal(form.ready_when[1].op, "not_in");
  assert.equal(form.ready_when[1].value, "running, pause");
  assert.equal(form.finished_when?.op, "below");
  assert.deepEqual(cycleToServer(form), {
    ...server,
    prepare_steps: [
      { entity: "switch.dw_power", action: "turn_on", data: {}, verify: { entity: "switch.dw_power", state: "on", timeout_seconds: 20 } },
      { entity: "select.dw_program", action: "select_option", data: { option: "{{program}}" } },
    ],
  });
});

test("empty rows are dropped and an empty option takes the program from the window", () => {
  const form = emptyCycle();
  form.ready_when.push({ entity: "", op: "state", value: "", label: "" });
  form.prepare_steps.push({ entity: "select.p", action: "select_option", value: "", verify_state: "" });
  form.prepare_steps.push({ entity: "", action: "turn_on", value: "", verify_state: "" });
  const sent = cycleToServer(form);
  assert.equal(sent.ready_when.length, 0);
  assert.equal(sent.prepare_steps.length, 1);
  assert.equal(sent.prepare_steps[0].data.option, "{{program}}");
  assert.equal(sent.started_when, null);
});

test("numbers are sent as numbers", () => {
  const form = emptyCycle();
  form.ready_when = [{ entity: "sensor.w", op: "below", value: "5", label: "" }];
  assert.equal(cycleToServer(form).ready_when[0].below, 5);
});

test("the form sees its own mistakes", () => {
  const form = emptyCycle();
  assert.deepEqual(cycleProblems(form, 1), ["cycle.problem.no_ready"]);
  form.ready_when = [{ entity: "sensor.w", op: "below", value: "", label: "" }];
  assert.deepEqual(cycleProblems(form, 0), ["cycle.problem.no_windows", "cycle.problem.number"]);
  form.ready_when = [{ entity: "sensor.w", op: "state", value: "on", label: "" }];
  assert.deepEqual(cycleProblems(form, 2), []);
});

test("programs come from the selector a step fills", () => {
  const form = emptyCycle();
  form.prepare_steps = [{ entity: "select.p", action: "select_option", value: "", verify_state: "" }];
  assert.equal(needsProgram(form), true);
  assert.deepEqual(programOptions(form, { "select.p": { attributes: { options: ["eco", "fast"] } } }), ["eco", "fast"]);
  form.prepare_steps[0].value = "eco";
  assert.equal(needsProgram(form), false);
});

test("what can start a cycle and what a step may do", () => {
  assert.equal(canStartCycle("button.start"), true);
  assert.equal(canStartCycle("climate.ac"), false);
  assert.equal(canStartCycle(null), false);
  assert.deepEqual(actionsFor("select.x"), ["select_option"]);
  assert.deepEqual(actionsFor("climate.x"), []);
});
