// The form for an appliance cycle (spec 10א.14): what makes it ready, how it is prepared,
// how to tell it started and finished. The page around it (windows, save) is in tab-devices.

import { html, nothing, type TemplateResult } from "lit";
import {
  OPS,
  PROGRAM_TOKEN,
  actionsFor,
  emptyCondition,
  emptyStep,
  type UiCondition,
  type UiCycle,
  type UiStep,
} from "./cycle-fields.ts";
import { t } from "./i18n.ts";

export const ENTITY_LIST_ID = "shabbat-entities";

const num = (e: Event): number => Number((e.target as HTMLInputElement).value);
const text = (e: Event): string => (e.target as HTMLInputElement).value;

function entityInput(value: string, onChange: (v: string) => void) {
  return html`<label class="field">${t("cycle.entity")}
    <input list=${ENTITY_LIST_ID} .value=${value} @change=${(e: Event) => onChange(text(e))} /></label>`;
}

function conditionRow(c: UiCondition, onChange: (c: UiCondition) => void, extra: TemplateResult | typeof nothing = nothing) {
  return html`<div class="row">
    ${entityInput(c.entity, (entity) => onChange({ ...c, entity }))}
    <label class="field">${t("cycle.op")}
      <select @change=${(e: Event) => onChange({ ...c, op: text(e) as UiCondition["op"] })}>
        ${OPS.map((o) => html`<option value=${o} ?selected=${c.op === o}>${t(`cycle.op.${o}`)}</option>`)}
      </select></label>
    <label class="field">${t(c.op === "in" || c.op === "not_in" ? "cycle.values" : "cycle.value")}
      <input style="width:130px" .value=${c.value} @change=${(e: Event) => onChange({ ...c, value: text(e) })} /></label>
    <label class="field">${t("cycle.label")}
      <input style="width:100px" .value=${c.label} @change=${(e: Event) => onChange({ ...c, label: text(e) })} /></label>
    ${extra}
  </div>`;
}

function stepRows(steps: UiStep[], onChange: (steps: UiStep[]) => void, addKey: string) {
  const update = (i: number, s: UiStep) => onChange(steps.map((x, n) => (n === i ? s : x)));
  return html`${steps.map((s, i) => {
    const actions = actionsFor(s.entity);
    return html`<div class="row">
      ${entityInput(s.entity, (entity) => update(i, { ...s, entity, action: actionsFor(entity)[0] ?? s.action }))}
      <label class="field">${t("cycle.action")}
        <select @change=${(e: Event) => update(i, { ...s, action: text(e) })}>
          ${(actions.length ? actions : [s.action]).map((a) => html`<option value=${a} ?selected=${s.action === a}>${a}</option>`)}
        </select></label>
      ${s.action === "select_option" || s.action === "set_value"
        ? html`<label class="field">${t(s.action === "set_value" ? "cycle.value" : "cycle.option")}
            <input style="width:130px" placeholder=${s.action === "select_option" ? PROGRAM_TOKEN : ""} .value=${s.value}
              @change=${(e: Event) => update(i, { ...s, value: text(e) })} /></label>`
        : nothing}
      <label class="field">${t("cycle.verify_state")}
        <input style="width:90px" .value=${s.verify_state} @change=${(e: Event) => update(i, { ...s, verify_state: text(e) })} /></label>
      <button class="danger" @click=${() => onChange(steps.filter((_, n) => n !== i))}>✕</button>
    </div>`;
  })}
  <button @click=${() => onChange([...steps, emptyStep()])}>＋ ${t(addKey)}</button>`;
}

/** Everything about the appliance except its windows. */
export function cycleConfig(c: UiCycle, change: (c: UiCycle) => void): TemplateResult {
  const set = (changes: Partial<UiCycle>) => change({ ...c, ...changes });
  return html`
    <h3>${t("cycle.ready_title")}</h3>
    <div class="muted">${t("cycle.ready_help")}</div>
    ${c.ready_when.map((cond, i) =>
      conditionRow(cond, (next) => set({ ready_when: c.ready_when.map((x, n) => (n === i ? next : x)) }),
        html`<button class="danger" @click=${() => set({ ready_when: c.ready_when.filter((_, n) => n !== i) })}>✕</button>`))}
    <button @click=${() => set({ ready_when: [...c.ready_when, emptyCondition()] })}>＋ ${t("cycle.add_ready")}</button>

    <h3>${t("cycle.prepare_title")}</h3>
    <div class="muted">${t("cycle.prepare_help")}</div>
    ${stepRows(c.prepare_steps, (prepare_steps) => set({ prepare_steps }), "cycle.add_step")}

    <h3>${t("cycle.started_title")}</h3>
    <div class="muted">${t("cycle.started_help")}</div>
    ${c.started_when
      ? conditionRow(c.started_when, (next) => set({ started_when: { ...next, timeout_minutes: c.started_when!.timeout_minutes } }),
          html`<label class="field">${t("cycle.timeout")}
              <input type="number" min="1" max="60" style="width:70px" .value=${String(c.started_when.timeout_minutes)}
                @change=${(e: Event) => set({ started_when: { ...c.started_when!, timeout_minutes: num(e) } })} /></label>
            <button class="danger" @click=${() => set({ started_when: null })}>✕</button>`)
      : html`<button @click=${() => set({ started_when: { ...emptyCondition(), timeout_minutes: 5 } })}>＋ ${t("cycle.add_started")}</button>`}

    <h3>${t("cycle.finished_title")}</h3>
    <div class="muted">${t("cycle.finished_help")}</div>
    ${c.finished_when
      ? conditionRow(c.finished_when, (next) => set({ finished_when: { ...next, stable_minutes: c.finished_when!.stable_minutes } }),
          html`<label class="field">${t("cycle.stable")}
              <input type="number" min="0" max="120" style="width:70px" .value=${String(c.finished_when.stable_minutes)}
                @change=${(e: Event) => set({ finished_when: { ...c.finished_when!, stable_minutes: num(e) } })} /></label>
            <button class="danger" @click=${() => set({ finished_when: null })}>✕</button>`)
      : html`<button @click=${() => set({ finished_when: { ...emptyCondition(), op: "below", stable_minutes: 10 } })}>＋ ${t("cycle.add_finished")}</button>`}

    <h3>${t("cycle.after_title")}</h3>
    ${stepRows(c.after_finish_steps, (after_finish_steps) => set({ after_finish_steps }), "cycle.add_step")}

    <h3>${t("cycle.limits_title")}</h3>
    <div class="row">
      <label class="field">${t("cycle.retry_every")}
        <input type="number" min="1" max="120" style="width:80px" .value=${String(c.retry_every_minutes)} @change=${(e: Event) => set({ retry_every_minutes: num(e) })} /></label>
      <label class="field">${t("cycle.max_starts")}
        <input type="number" min="1" max="6" style="width:80px" .value=${String(c.max_starts_per_shabbat)} @change=${(e: Event) => set({ max_starts_per_shabbat: num(e) })} /></label>
      <label class="field">${t("cycle.max_runtime")}
        <input type="number" min="10" max="1440" style="width:90px" .value=${String(c.max_runtime_minutes)} @change=${(e: Event) => set({ max_runtime_minutes: num(e) })} /></label>
    </div>`;
}

/** The live state of each run on this Shabbat, for the editor and the cards. */
export function cycleStatus(status: { runs: any[]; starts_done: number; starts_max?: number } | undefined) {
  if (!status) return nothing;
  return html`<div class="muted">
    ${t("cycle.starts", { done: status.starts_done, max: status.starts_max ?? "?" })}
    ${status.runs.map(
      (r) => html`<div>${r.day} · ${r.window} · ${t(`cycle.status.${r.status}`)}${r.not_ready?.length ? ` (${r.not_ready.join(", ")})` : ""}</div>`,
    )}
  </div>`;
}
