// Appliance cycles (spec 10א.14): the form's shape, and how it converts to and from what the
// server stores. Pure functions (no DOM) so they can be tested. The server validates again.

export type Op = "state" | "in" | "not_in" | "above" | "below";
export const OPS: Op[] = ["state", "in", "not_in", "above", "below"];

/** What a person edits: one test on an entity. */
export interface UiCondition {
  entity: string;
  op: Op;
  value: string;
  label: string;
}

/** One step before the start or after the end: call a service on an entity, maybe check it. */
export interface UiStep {
  entity: string;
  action: string;
  value: string;
  verify_state: string;
}

export interface UiCycle {
  prepare_steps: UiStep[];
  ready_when: UiCondition[];
  started_when: (UiCondition & { timeout_minutes: number }) | null;
  finished_when: (UiCondition & { stable_minutes: number }) | null;
  after_finish_steps: UiStep[];
  retry_every_minutes: number;
  max_starts_per_shabbat: number;
  max_runtime_minutes: number;
}

export const PROGRAM_TOKEN = "{{program}}";

/** What a step may do, by kind of entity (the server accepts the same list). */
const STEP_ACTIONS: Record<string, string[]> = {
  switch: ["turn_on", "turn_off"],
  input_boolean: ["turn_on", "turn_off"],
  button: ["press"],
  input_button: ["press"],
  select: ["select_option"],
  input_select: ["select_option"],
  number: ["set_value"],
  input_number: ["set_value"],
  script: ["turn_on"],
  scene: ["turn_on"],
};

export const STEP_DOMAINS = Object.keys(STEP_ACTIONS);
/** Entities that can start a cycle by themselves. */
export const START_DOMAINS = ["button", "input_button", "switch", "input_boolean", "script", "scene"];

export const domainOf = (entityId: string): string => entityId.split(".")[0] ?? "";

export function actionsFor(entityId: string): string[] {
  return STEP_ACTIONS[domainOf(entityId)] ?? [];
}

export function canStartCycle(entityId: string | null | undefined): boolean {
  return !!entityId && START_DOMAINS.includes(domainOf(entityId));
}

export function emptyCondition(): UiCondition {
  return { entity: "", op: "state", value: "", label: "" };
}

export function emptyStep(): UiStep {
  return { entity: "", action: "turn_on", value: "", verify_state: "" };
}

export function emptyCycle(): UiCycle {
  return {
    prepare_steps: [],
    ready_when: [emptyCondition()],
    started_when: null,
    finished_when: null,
    after_finish_steps: [],
    retry_every_minutes: 10,
    max_starts_per_shabbat: 2,
    max_runtime_minutes: 240,
  };
}

// ----------------------------------------------------------------------- to the server
const list = (text: string): string[] =>
  text
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

export function conditionToServer(c: UiCondition): Record<string, any> {
  const out: Record<string, any> = { entity: c.entity.trim() };
  if (c.op === "in" || c.op === "not_in") out[c.op] = list(c.value);
  else if (c.op === "above" || c.op === "below") out[c.op] = Number(c.value);
  else out.state = c.value.trim();
  if (c.label.trim()) out.label = c.label.trim();
  return out;
}

export function stepToServer(s: UiStep): Record<string, any> {
  const data: Record<string, any> = {};
  if (s.action === "select_option") data.option = s.value.trim() || PROGRAM_TOKEN;
  else if (s.action === "set_value" && s.value.trim() !== "") data.value = Number(s.value);
  const step: Record<string, any> = { entity: s.entity.trim(), action: s.action, data };
  if (s.verify_state.trim()) step.verify = { entity: s.entity.trim(), state: s.verify_state.trim(), timeout_seconds: 20 };
  return step;
}

const filled = <T extends { entity: string }>(rows: T[]): T[] => rows.filter((r) => r.entity.trim() !== "");

export function cycleToServer(c: UiCycle): Record<string, any> {
  const started = c.started_when && c.started_when.entity.trim() ? c.started_when : null;
  const finished = c.finished_when && c.finished_when.entity.trim() ? c.finished_when : null;
  return {
    prepare_steps: filled(c.prepare_steps).map(stepToServer),
    ready_when: filled(c.ready_when).map(conditionToServer),
    started_when: started ? { ...conditionToServer(started), timeout_minutes: started.timeout_minutes } : null,
    finished_when: finished ? { ...conditionToServer(finished), stable_minutes: finished.stable_minutes } : null,
    after_finish_steps: filled(c.after_finish_steps).map(stepToServer),
    retry_every_minutes: c.retry_every_minutes,
    max_starts_per_shabbat: c.max_starts_per_shabbat,
    max_runtime_minutes: c.max_runtime_minutes,
  };
}

// ----------------------------------------------------------------------- from the server
export function conditionFromServer(raw: Record<string, any>): UiCondition {
  const op = OPS.find((key) => key in raw) ?? "state";
  const value = Array.isArray(raw[op]) ? raw[op].join(", ") : String(raw[op] ?? "");
  return { entity: raw.entity ?? "", op, value, label: raw.label ?? "" };
}

export function stepFromServer(raw: Record<string, any>): UiStep {
  const data = raw.data ?? {};
  return {
    entity: raw.entity ?? "",
    action: raw.action ?? "turn_on",
    value: String(data.option ?? data.value ?? ""),
    verify_state: raw.verify?.state ?? "",
  };
}

export function cycleFromServer(raw: Record<string, any>): UiCycle {
  return {
    prepare_steps: (raw.prepare_steps ?? []).map(stepFromServer),
    ready_when: (raw.ready_when ?? []).map(conditionFromServer),
    started_when: raw.started_when
      ? { ...conditionFromServer(raw.started_when), timeout_minutes: raw.started_when.timeout_minutes ?? 5 }
      : null,
    finished_when: raw.finished_when
      ? { ...conditionFromServer(raw.finished_when), stable_minutes: raw.finished_when.stable_minutes ?? 10 }
      : null,
    after_finish_steps: (raw.after_finish_steps ?? []).map(stepFromServer),
    retry_every_minutes: raw.retry_every_minutes ?? 10,
    max_starts_per_shabbat: raw.max_starts_per_shabbat ?? 2,
    max_runtime_minutes: raw.max_runtime_minutes ?? 240,
  };
}

// ----------------------------------------------------------------------- hints
/** The programs an appliance offers: the options of the selector a step fills from the window. */
export function programOptions(
  cycle: UiCycle,
  states: Record<string, { attributes: Record<string, any> }>,
): string[] {
  for (const step of cycle.prepare_steps) {
    if (step.action !== "select_option" || (step.value && step.value !== PROGRAM_TOKEN)) continue;
    const options = states[step.entity]?.attributes?.options;
    if (Array.isArray(options)) return options.map(String);
  }
  return [];
}

/** Whether windows need a program (a step takes it from the window). */
export function needsProgram(cycle: UiCycle): boolean {
  return cycle.prepare_steps.some(
    (s) => s.entity.trim() && s.action === "select_option" && (!s.value.trim() || s.value === PROGRAM_TOKEN),
  );
}

/** Problems the form can see by itself, as translation keys (empty when it looks fine). */
export function cycleProblems(c: UiCycle, windows: number): string[] {
  const problems: string[] = [];
  if (!windows) problems.push("cycle.problem.no_windows");
  if (!filled(c.ready_when).length) problems.push("cycle.problem.no_ready");
  for (const cond of [...filled(c.ready_when), ...(c.started_when ? [c.started_when] : []), ...(c.finished_when ? [c.finished_when] : [])]) {
    if (!cond.entity.trim()) continue;
    if ((cond.op === "above" || cond.op === "below") && cond.value.trim() === "") problems.push("cycle.problem.number");
    if (cond.op !== "above" && cond.op !== "below" && cond.value.trim() === "") problems.push("cycle.problem.value");
  }
  return [...new Set(problems)];
}
