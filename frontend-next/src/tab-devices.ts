import { safeDefine } from "./define.ts";
import { html, nothing, svg } from "lit";
import { property, state } from "lit/decorators.js";
import type { DeviceView } from "./api.ts";
import {
  SAFETY_CLASSES,
  adapterOf,
  cleanSettings,
  defaultSettings,
  describeSettings,
  fieldsFor,
  coverChoice,
  withCoverChoice,
  type CoverChoice,
  type Field,
} from "./device-fields.ts";
import "./help-icon.ts";
import type { HelpTopic } from "./help-topics.ts";
import { cycleConfig, cycleStatus } from "./cycle-editor.ts";
import {
  canStartCycle,
  cycleFromServer,
  cycleProblems,
  cycleToServer,
  emptyCycle,
  needsProgram,
  programOptions,
  type UiCycle,
} from "./cycle-fields.ts";
import { arcPath, parseHHMM, DEFAULT_DISPLAY } from "./dial-logic.ts";
import { t } from "./i18n.ts";
import { timeField } from "./time-field.ts";
import { TabBase } from "./tab-base.ts";
import { segToggle } from "./toggle.ts";

interface Found {
  entity: string;
  entity_id: string;
  name: string;
  adapter: string;
  default_safety: string;
  in_use: boolean;
  device_name: string | null;
  area: string | null;
  integration: string;
  hidden: boolean;
  category: string | null;
}

interface PowerSensor {
  entity_id: string;
  name: string;
  kind: string;
  unit: string | null;
  same_device: boolean;
}

interface Win {
  id: string;
  from: string;
  to: string;
  settings: Record<string, any>;
}

interface Draft {
  id: string | null;
  revision: number | null;
  name: string;
  entity: string;
  entityId: string;
  enabled: boolean;
  mode: string;
  settings: Record<string, any>;
  windows: Win[];
  outside_behavior: string;
  outside_settings: Record<string, any>;
  entry_behavior: string;
  entry_settings: Record<string, any>;
  exit_action: string;
  exit_settings: Record<string, any>;
  away_action: string;
  away_settings: Record<string, any>;
  skip_behavior: string;
  safety: DeviceView["safety"];
  guard: Record<string, any>;
  lead_actions: any[];
  exit_actions: any[];
  suspend_windows_during_native: boolean;
  cycle: UiCycle | null;
  /** The administrator confirmed that the appliance runs on its own (needed once). */
  ackCycle: boolean;
}

const COLORS = ["#42a5f5", "#ef5350", "#66bb6a", "#ffa726", "#ab47bc", "#26c6da", "#8d6e63", "#ec407a"];

const fromDevice = (d: DeviceView): Draft => ({
  id: d.id,
  revision: d.revision,
  name: d.name,
  entity: d.entity,
  entityId: d.entity_id ?? "",
  enabled: d.enabled,
  mode: d.mode,
  settings: { ...d.settings },
  windows: d.windows.map((w) => ({ ...w, settings: { ...w.settings } })),
  outside_behavior: d.outside_behavior,
  outside_settings: { ...d.outside_settings },
  entry_behavior: d.entry_behavior,
  entry_settings: { ...d.entry_settings },
  exit_action: d.exit_action,
  exit_settings: { ...d.exit_settings },
  away_action: d.away_action,
  away_settings: { ...d.away_settings },
  skip_behavior: d.skip_behavior,
  safety: { ...d.safety, acks: [...(d.safety.acks ?? [])] },
  guard: { ...d.guard },
  lead_actions: d.lead_actions.map((a) => ({ ...a })),
  exit_actions: d.exit_actions.map((a) => ({ ...a })),
  suspend_windows_during_native: d.suspend_windows_during_native,
  cycle: d.cycle ? cycleFromServer(d.cycle) : null,
  ackCycle: false,
});

const BEHAVIOUR_HELP: Record<string, HelpTopic> = {
  outside_behavior: "device_outside",
  entry_behavior: "device_entry",
  exit_action: "device_exit",
  away_action: "device_away",
  skip_behavior: "device_skip",
};

export class TabDevices extends TabBase {
  @property() selectId = "";
  /** Set by the combined clocks tab: its own list replaces this one. */
  @property({ type: Boolean }) hideList = false;
  @property({ type: Boolean }) openNew = false;
  @state() private draft: Draft | null = null;
  @state() private found: Found[] = [];
  @state() private filter = "";
  @state() private picking = false;
  @state() private preview: any[] | null = null;
  @state() private previewProjected = false;
  @state() private suggestions: any[] = [];
  @state() private powerSensors: PowerSensor[] = [];
  @state() private showAll = false;
  @state() private cycleSuggestion: { profile: string; cycle: Record<string, any>; notes: string[] } | null = null;

  protected firstUpdated(): void {
    if (this.openNew && !this.draft && !this.picking) void this.startAdding();
  }

  protected updated(): void {
    if (this.selectId && !this.draft && !this.picking) {
      const wanted = this.snapshot?.devices.find((d) => d.id === this.selectId);
      if (wanted) void this.edit(wanted);
    }
  }

  private get attrs(): Record<string, any> {
    return this.draft ? (this.hass.states[this.draft.entityId]?.attributes ?? {}) : {};
  }

  private get adapter() {
    return this.draft ? adapterOf(this.draft.entityId) : null;
  }

  private patch(changes: Partial<Draft>): void {
    if (this.draft) this.draft = { ...this.draft, ...changes };
  }

  private async startAdding(): Promise<void> {
    this.picking = true;
    this.draft = null;
    await this.run(async () => {
      this.found = await this.api.call<Found[]>("device/discover");
    });
  }

  private async pick(item: Found): Promise<void> {
    const adapter = adapterOf(item.entity_id);
    const isCycle = item.adapter === "cycle";
    this.picking = false;
    this.draft = {
      id: null,
      revision: null,
      name: item.name,
      entity: item.entity,
      entityId: item.entity_id,
      enabled: true,
      mode: "schedule",
      settings: adapter ? defaultSettings(adapter, this.hass.states[item.entity_id]?.attributes) : {},
      windows: [],
      outside_behavior: "off",
      outside_settings: {},
      entry_behavior: "follow_windows",
      entry_settings: {},
      exit_action: "none",
      exit_settings: {},
      away_action: "off",
      away_settings: {},
      skip_behavior: "off",
      safety: { class: item.default_safety, acks: [] },
      guard: adapter === "climate" ? { min_off_minutes: 5, min_on_minutes: 5, verify_delay_seconds: 10 } : {},
      lead_actions: [],
      exit_actions: [],
      suspend_windows_during_native: false,
      cycle: isCycle ? emptyCycle() : null,
      ackCycle: false,
    };
    await this.loadAux(item.entity);
  }

  private async loadAux(entity: string): Promise<void> {
    this.suggestions = await this.api.call("device/suggest", { entity }).catch(() => []);
    this.cycleSuggestion = this.draft?.cycle
      ? ((await this.api.call<{ suggestion: any }>("device/suggest_cycle", { entity }).catch(() => null))?.suggestion ?? null)
      : null;
    const sensors = await this.api.call<PowerSensor[]>("device/power_sensors", { entity }).catch(() => []);
    this.powerSensors = Array.isArray(sensors) ? sensors : [];
  }

  private async edit(device: DeviceView): Promise<void> {
    this.draft = fromDevice(device);
    this.picking = false;
    await this.loadAux(device.entity);
  }

  private async save(): Promise<void> {
    const d = this.draft!;
    if (d.cycle) return this.saveCycle(d);
    const adapter = this.adapter!;
    const clean = (s: Record<string, any>) => cleanSettings(adapter, s);
    const fields: Record<string, any> = {
      name: d.name,
      entity: d.entity,
      enabled: d.enabled,
      mode: d.mode,
      settings: clean(d.settings),
      windows: d.windows.map((w) => ({ id: w.id, from: w.from, to: w.to, settings: clean(w.settings) })),
      outside_behavior: d.outside_behavior,
      outside_settings: clean(d.outside_settings),
      entry_behavior: d.entry_behavior,
      entry_settings: clean(d.entry_settings),
      exit_action: d.exit_action,
      exit_settings: clean(d.exit_settings),
      away_action: d.away_action,
      away_settings: clean(d.away_settings),
      skip_behavior: d.skip_behavior,
      safety: d.safety,
      guard: d.guard,
      lead_actions: d.lead_actions,
      exit_actions: d.exit_actions,
      suspend_windows_during_native: d.suspend_windows_during_native,
    };
    await this.run(async () => {
      const saved = await this.api.call<DeviceView>("device/save", {
        ...(d.id ? { device_id: d.id, expected_revision: d.revision } : {}),
        fields,
      });
      this.draft = fromDevice({ ...saved, entity_id: d.entityId } as DeviceView);
    }, t("settings.saved"));
  }

  private async saveCycle(d: Draft): Promise<void> {
    const fields: Record<string, any> = {
      name: d.name,
      entity: d.entity,
      enabled: d.enabled,
      windows: d.windows.map((w) => ({
        id: w.id,
        from: w.from,
        to: w.to,
        settings: w.settings.program ? { program: w.settings.program } : {},
      })),
      safety: { ...d.safety, class: "appliance", ...(d.ackCycle ? { ack_cycle: true } : {}) },
      lead_actions: d.lead_actions,
      exit_actions: d.exit_actions,
      cycle: cycleToServer(d.cycle!),
    };
    await this.run(async () => {
      const saved = await this.api.call<DeviceView>("device/save", {
        ...(d.id ? { device_id: d.id, expected_revision: d.revision } : {}),
        fields,
      });
      this.draft = fromDevice({ ...saved, entity_id: d.entityId } as DeviceView);
    }, t("settings.saved"));
  }

  /** Switch a device on or off for good, straight from the list. */
  private async quickEnable(d: DeviceView, enabled: boolean): Promise<void> {
    await this.run(async () => {
      const saved = await this.api.call<DeviceView>("device/save", {
        device_id: d.id,
        expected_revision: d.revision,
        fields: { enabled },
      });
      if (this.draft?.id === d.id) this.draft = fromDevice({ ...saved, entity_id: d.entity_id } as DeviceView);
    }, t("settings.saved"));
  }

  private async deleteDevice(): Promise<void> {
    if (!this.draft?.id || !confirm(t("settings.confirm_delete", { name: this.draft.name }))) return;
    await this.run(async () => {
      await this.api.call("device/delete", { device_id: this.draft!.id });
      this.draft = null;
    });
  }

  private async showPreview(): Promise<void> {
    await this.run(async () => {
      const result = await this.api.call<{ events: any[]; projected?: boolean }>("simulate");
      this.preview = result.events;
      this.previewProjected = !!result.projected;
    });
  }

  // ------------------------------------------------------------------ field inputs
  private fieldInput(field: Field, values: Record<string, any>, change: (v: Record<string, any>) => void) {
    const value = values[field.key];
    const label = t(`field.${field.key}`);
    const set = (v: unknown) => change({ ...values, [field.key]: v });
    if (field.type === "bool") {
      // two visible choices (On / Off) instead of a tick box, so the state is always readable
      const state = value === undefined ? field.key === "on" : value === true;
      return segToggle({
        label,
        value: state,
        onChange: set,
        trueText: t(`field.${field.key}.true`),
        falseText: t(`field.${field.key}.false`),
      });
    }
    if (field.type === "cover") {
      const choice = coverChoice(values);
      return html`<label class="field">${t("field.cover")}
        <select @change=${(e: Event) => change(withCoverChoice(values, (e.target as HTMLSelectElement).value as CoverChoice))}>
          <option value="" ?selected=${choice === ""}>—</option>
          <option value="open" ?selected=${choice === "open"}>${t("cover.open")}</option>
          <option value="closed" ?selected=${choice === "closed"}>${t("cover.closed")}</option>
          <option value="percent" ?selected=${choice === "percent"}>${t("cover.percent")}</option>
        </select></label>
        ${choice === "percent"
          ? html`<label class="field">${t("field.position")}
              <input type="number" style="width:90px" min="0" max="100" step="1" .value=${String(values.position)}
                @change=${(e: Event) => change(withCoverChoice(values, "percent", Number((e.target as HTMLInputElement).value)))} /></label>`
          : nothing}`;
    }
    if (field.type === "select") {
      return html`<label class="field">${label}
        <select @change=${(e: Event) => set((e.target as HTMLSelectElement).value || undefined)}>
          <option value="">—</option>
          ${field.options!.map((o) => html`<option value=${o} ?selected=${value === o}>${o}</option>`)}
        </select></label>`;
    }
    return html`<label class="field">${label}
      <input type="number" style="width:90px" min=${field.min ?? nothing} max=${field.max ?? nothing}
        step=${field.step ?? nothing} .value=${value === undefined ? "" : String(value)}
        @change=${(e: Event) => {
          const text = (e.target as HTMLInputElement).value;
          set(text === "" ? undefined : Number(text));
        }} /></label>`;
  }

  private settingsForm(values: Record<string, any>, change: (v: Record<string, any>) => void) {
    const adapter = this.adapter;
    if (!adapter) return nothing;
    return html`<span class="row">${fieldsFor(adapter, this.attrs).map((f) => this.fieldInput(f, values, change))}</span>`;
  }

  // ------------------------------------------------------------------ windows
  private ring(d: Draft) {
    const display = this.snapshot.display ?? DEFAULT_DISPLAY;
    return html`<svg viewBox="0 0 200 200" style="max-width:260px;direction:ltr" role="img"
      aria-label=${t("settings.windows")}>
      <circle cx="100" cy="100" r="80" fill="none" stroke="var(--divider-color,#ccc)" stroke-width="14" />
      ${d.windows.map((w, i) => {
        try {
          const start = parseHHMM(w.from);
          const end = parseHHMM(w.to);
          const path = arcPath(start, end === 1440 && start === 0 ? 1439.9 : end, 80, display);
          return svg`<path d=${path} fill="none" stroke=${COLORS[i % COLORS.length]} stroke-width="14"
            stroke-dasharray=${i % 2 ? "6 2" : "none"}><title>${w.from}–${w.to} ${describeSettings(w.settings)}</title></path>`;
        } catch {
          return nothing;
        }
      })}
      <text x="100" y="104" text-anchor="middle" font-size="9" fill="currentColor">${d.windows.length} ${t("settings.windows")}</text>
    </svg>`;
  }

  private windowsEditor(d: Draft) {
    const adapter = this.adapter!;
    const update = (index: number, w: Win) => {
      const windows = [...d.windows];
      windows[index] = w;
      this.patch({ windows });
    };
    return html`<h3>${t("settings.windows")}</h3>
      <div class="row">${this.ring(d)}
        <div class="wins">
          ${d.windows.map(
            (w, i) => html`<div class="row" style="border-inline-start:6px solid ${COLORS[i % COLORS.length]};padding-inline-start:6px">
              ${timeField(w.from, t("cycle.from"), (v) => update(i, { ...w, from: v }))}
              ${timeField(w.to, t("cycle.to"), (v) => update(i, { ...w, to: v }))}
              ${this.settingsForm(w.settings, (s) => update(i, { ...w, settings: s }))}
              <button class="danger" @click=${() => this.patch({ windows: d.windows.filter((_, n) => n !== i) })}>✕</button>
            </div>`,
          )}
          <button @click=${() => {
            const last = d.windows.at(-1);
            const from = last ? last.to : "20:00";
            const start = parseHHMM(from === "24:00" ? "00:00" : from);
            const end = (start + 180) % 1440;
            const hh = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
            this.patch({
              windows: [
                ...d.windows,
                { id: `w${Date.now() % 100000}`, from: hh(start), to: hh(end), settings: defaultSettings(adapter, this.attrs) },
              ],
            });
          }}>＋ ${t("settings.add_window")}</button>
        </div>
      </div>`;
  }

  // ------------------------------------------------------------------ appliance cycle
  private cycleWindows(d: Draft) {
    const cycle = d.cycle!;
    const programs = programOptions(cycle, this.hass.states);
    const wantsProgram = needsProgram(cycle);
    const update = (index: number, w: Win) => {
      const windows = [...d.windows];
      windows[index] = w;
      this.patch({ windows });
    };
    return html`<h3>${t("cycle.windows_title")}</h3>
      <div class="muted">${t("cycle.windows_help")}</div>
      <div class="row">${this.ring(d)}
        <div>
          ${d.windows.map(
            (w, i) => html`<div class="row" style="border-inline-start:6px solid ${COLORS[i % COLORS.length]};padding-inline-start:6px">
              <div class="field">${t("cycle.from")}${timeField(w.from, t("cycle.from"), (v) => update(i, { ...w, from: v }))}</div>
              <div class="field">${t("cycle.to")}${timeField(w.to, t("cycle.to"), (v) => update(i, { ...w, to: v }))}</div>
              ${wantsProgram
                ? programs.length
                  ? html`<label class="field">${t("cycle.program")}
                      <select @change=${(e: Event) => update(i, { ...w, settings: { program: (e.target as HTMLSelectElement).value } })}>
                        <option value="">—</option>
                        ${programs.map((p) => html`<option value=${p} ?selected=${w.settings.program === p}>${p}</option>`)}
                      </select></label>`
                  : html`<label class="field">${t("cycle.program")}<input style="width:130px" .value=${w.settings.program ?? ""}
                      @change=${(e: Event) => update(i, { ...w, settings: { program: (e.target as HTMLInputElement).value } })} /></label>`
                : nothing}
              <button class="danger" @click=${() => this.patch({ windows: d.windows.filter((_, n) => n !== i) })}>✕</button>
            </div>`,
          )}
          <button @click=${() => {
            const last = d.windows.at(-1);
            const start = last ? parseHHMM(last.to === "24:00" ? "00:00" : last.to) : 20 * 60 + 30;
            const end = (start + 120) % 1440;
            const hh = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
            this.patch({ windows: [...d.windows, { id: `w${Date.now() % 100000}`, from: hh(start), to: hh(end), settings: {} }] });
          }}>＋ ${t("cycle.add_window")}</button>
        </div>
      </div>`;
  }

  private cycleEditor(d: Draft) {
    const cycle = d.cycle!;
    const status = this.snapshot?.devices.find((x) => x.id === d.id)?.cycle_status;
    const problems = cycleProblems(cycle, d.windows.length);
    const acked = (d.safety.acks?.length ?? 0) > 0 || d.ackCycle;
    return html`<div class="card">
      <datalist id="shabbat-entities">
        ${Object.keys(this.hass.states)
          .filter((id) => /^(switch|input_boolean|button|input_button|select|input_select|number|input_number|script|scene|sensor|binary_sensor)\./.test(id))
          .map((id) => html`<option value=${id}></option>`)}
      </datalist>
      <div class="row">
        <label class="field">${t("settings.name")}
          <input .value=${d.name} @input=${(e: Event) => this.patch({ name: (e.target as HTMLInputElement).value })} /></label>
        <span class="muted">${d.entityId} · ${t("cycle.kind")}</span>
        ${segToggle({ value: d.enabled, onChange: (v) => this.patch({ enabled: v }), trueText: t("toggle.enabled"), falseText: t("toggle.disabled") })}
      </div>
      <div class="muted">${t("cycle.intro")}</div>
      ${d.id ? cycleStatus(status) : nothing}
      ${this.cycleSuggestion
        ? html`<div class="warn">
            <button @click=${() => this.patch({ cycle: cycleFromServer(this.cycleSuggestion!.cycle) })}>
              ${t("cycle.fill", { name: this.cycleSuggestion.profile })}</button>
            <div class="muted">${t("cycle.fill_notes")}</div>
          </div>`
        : nothing}
      ${this.cycleWindows(d)}
      ${cycleConfig(cycle, (next) => this.patch({ cycle: next }))}
      <h3>${t("device.safety")}</h3>
      <div class="warn">
        ${t("cycle.ack_text")}
        ${segToggle({ label: t("cycle.ack"), value: acked, onChange: (v) => this.patch({ ackCycle: v }), trueText: t("toggle.yes"), falseText: t("toggle.no") })}
      </div>
      ${problems.map((p) => html`<div class="warn">${t(p)}</div>`)}
      <div class="row">
        <button class="primary" ?disabled=${!d.name.trim() || !acked || problems.length > 0} @click=${() => this.save()}>${t("settings.save")}</button>
        ${d.id ? html`<button class="danger" @click=${() => this.deleteDevice()}>${t("settings.delete")}</button>` : nothing}
        <button @click=${() => this.showPreview()}>${t("device.preview")}</button>
        ${adapterOf(d.entityId)
          ? html`<button @click=${() => this.patch({ cycle: null, windows: [], safety: { class: "none", acks: [] } })}>${t("cycle.make_normal")}</button>`
          : nothing}
      </div>
    </div>`;
  }

  private behaviour(
    label: string,
    key: "outside_behavior" | "entry_behavior" | "exit_action" | "away_action" | "skip_behavior",
    options: string[],
    settingsKey?: "outside_settings" | "entry_settings" | "exit_settings" | "away_settings",
  ) {
    const d = this.draft!;
    return html`<div class="row"><label class="field">${label}
      <select @change=${(e: Event) => this.patch({ [key]: (e.target as HTMLSelectElement).value } as Partial<Draft>)}>
        ${options.map((o) => html`<option value=${o} ?selected=${d[key] === o}>${t(`device.opt.${o}`)}</option>`)}
      </select></label>
      ${settingsKey && d[key] === "set"
        ? this.settingsForm(d[settingsKey], (s) => this.patch({ [settingsKey]: s } as Partial<Draft>))
        : nothing}</div>`;
  }

  // ------------------------------------------------------------------ actions before / after
  private actionRows(kind: "lead_actions" | "exit_actions", d: Draft) {
    const rows = d[kind];
    const update = (i: number, a: any) => {
      const next = [...rows];
      next[i] = a;
      this.patch({ [kind]: next } as Partial<Draft>);
    };
    return html`${rows.map(
      (a, i) => html`<div class="row">
        <label class="field">${t("device.action_target")}
          <input list="shabbat-entities" .value=${a.target?.entity ?? ""}
            @change=${(e: Event) => update(i, { ...a, target: { entity: (e.target as HTMLInputElement).value } })} /></label>
        <label class="field">${t("device.action_service")}
          <input style="width:110px" .value=${a.action ?? ""} @change=${(e: Event) => update(i, { ...a, action: (e.target as HTMLInputElement).value })} /></label>
        ${kind === "lead_actions"
          ? html`<label class="field">${t("device.lead_minutes")}
              <input type="number" style="width:70px" .value=${String(a.lead_minutes ?? 20)}
                @change=${(e: Event) => update(i, { ...a, lead_minutes: Number((e.target as HTMLInputElement).value) })} /></label>`
          : html`<label class="field">${t("device.retry_minutes")}
              <input type="number" style="width:70px" .value=${String(a.retry_until_minutes ?? 15)}
                @change=${(e: Event) => update(i, { ...a, retry_until_minutes: Number((e.target as HTMLInputElement).value) })} /></label>
              ${segToggle({ label: t("device.restore"), value: !!a.restore, onChange: (v) => update(i, { ...a, restore: v }), trueText: t("toggle.yes"), falseText: t("toggle.no") })}`}
        <label class="field">${t("device.verify_state")}
          <input style="width:80px" .value=${a.verify?.state ?? ""}
            @change=${(e: Event) => {
              const value = (e.target as HTMLInputElement).value;
              update(i, { ...a, verify: value ? { entity: a.target?.entity, state: value, timeout_seconds: 60 } : null });
            }} /></label>
        <button class="danger" @click=${() => this.patch({ [kind]: rows.filter((_, n) => n !== i) } as Partial<Draft>)}>✕</button>
      </div>`,
    )}
    <button @click=${() => this.patch({ [kind]: [...rows, { target: { entity: "" }, action: "turn_on" }] } as Partial<Draft>)}>
      ＋ ${t(kind === "lead_actions" ? "device.add_lead" : "device.add_exit")}</button>`;
  }

  // ------------------------------------------------------------------ safety
  private safety(d: Draft) {
    const restricted = ["heating", "water", "access"].includes(d.safety.class);
    return html`<h3>${t("device.safety")}</h3>
      <div class="row">
        <label class="field">${t("device.safety_class")}
          <select @change=${(e: Event) => this.patch({ safety: { ...d.safety, class: (e.target as HTMLSelectElement).value } })}>
            ${SAFETY_CLASSES.map((c) => html`<option value=${c} ?selected=${d.safety.class === c}>${t(`safety.${c}`)}</option>`)}
          </select></label>
        <span class="muted">${t(`safety.${d.safety.class}.help`)}</span>
      </div>
      ${restricted
        ? html`<div class="warn">
            ${t("device.safety_disclaimer")}
            <div class="row">
              ${segToggle({ label: t("device.allow_auto_on"), value: !!d.safety.allow_auto_on, onChange: (v) => this.patch({ safety: { ...d.safety, allow_auto_on: v } }), trueText: t("toggle.yes"), falseText: t("toggle.no") })}
              <label class="field">${t("device.max_on_minutes")}
                <input type="number" style="width:90px" .value=${String(d.safety.max_continuous_on_minutes ?? "")}
                  @change=${(e: Event) => this.patch({ safety: { ...d.safety, max_continuous_on_minutes: Number((e.target as HTMLInputElement).value) } })} /></label>
            </div>
            ${d.safety.acks?.length
              ? html`<div class="muted">${t("device.acked", { count: d.safety.acks.length })}</div>`
              : nothing}
            ${d.id && d.safety.allow_auto_on
              ? html`<button @click=${() => this.run(async () => {
                  await this.api.call("device/ack_auto_on", { device_id: d.id, max_continuous_on_minutes: d.safety.max_continuous_on_minutes ?? 60 });
                }, t("device.ack_done"))}>${t("device.ack")}</button>`
              : nothing}
          </div>`
        : nothing}`;
  }

  private editor(d: Draft) {
    if (d.cycle) return this.cycleEditor(d);
    const adapter = this.adapter;
    const compressor = adapter === "climate";
    return html`<div class="card">
      <datalist id="shabbat-entities">
        ${Object.keys(this.hass.states).filter((id) => /^(switch|input_boolean|button|select|number|script|scene|climate|fan)\./.test(id)).map((id) => html`<option value=${id}></option>`)}
      </datalist>
      <div class="row">
        <label class="field">${t("settings.name")}
          <input .value=${d.name} @input=${(e: Event) => this.patch({ name: (e.target as HTMLInputElement).value })} /></label>
        ${canStartCycle(d.entityId)
          ? html`<button @click=${() => this.patch({ cycle: emptyCycle(), windows: [], safety: { class: "appliance", acks: [] } })}>${t("cycle.make_cycle")}</button>`
          : nothing}
        ${segToggle({ value: d.enabled, onChange: (v) => this.patch({ enabled: v }), trueText: t("toggle.enabled"), falseText: t("toggle.disabled") })}
        <label class="field">${t("device.mode")}<shabbatx-help topic="device_mode"></shabbatx-help>
          <select @change=${(e: Event) => this.patch({ mode: (e.target as HTMLSelectElement).value })}>
            ${["schedule", "always", "entry_only"].map((m) => html`<option value=${m} ?selected=${d.mode === m}>${t(`device.mode.${m}`)}</option>`)}
          </select></label>
      </div>
      ${d.mode === "schedule" ? this.windowsEditor(d) : nothing}
      ${d.mode === "always"
        ? html`<h3>${t("device.always_settings")}</h3>${this.settingsForm(d.settings, (s) => this.patch({ settings: s }))}`
        : nothing}
      <details class="adv" ?open=${["heating", "water", "access"].includes(d.safety.class)}>
        <summary>${t("adv.title")}</summary>
        <div class="muted">${t("adv.help")}</div>
        <div class="muted">${t("adv.technical")}: ${d.entityId} · ${adapter ?? ""}</div>
      ${d.mode === "schedule" ? this.behaviour(t("device.outside"), "outside_behavior", ["off", "leave", "set"], "outside_settings") : nothing}
      ${d.mode !== "always" ? this.behaviour(t("device.entry"), "entry_behavior", d.mode === "entry_only" ? ["none", "set"] : ["follow_windows", "none", "set"], "entry_settings") : nothing}
      ${this.behaviour(t("device.exit"), "exit_action", ["none", "off", "set"], "exit_settings")}
      ${this.behaviour(t("device.away"), "away_action", ["off", "none", "set"], "away_settings")}
      ${this.behaviour(t("device.skip"), "skip_behavior", ["off", "none"])}
      ${compressor
        ? html`<div class="row">
            <label class="field">${t("device.min_off")}<shabbatx-help topic="device_guard"></shabbatx-help><input type="number" style="width:80px" .value=${String(d.guard.min_off_minutes ?? 0)}
              @change=${(e: Event) => this.patch({ guard: { ...d.guard, min_off_minutes: Number((e.target as HTMLInputElement).value) } })} /></label>
            <label class="field">${t("device.min_on")}<input type="number" style="width:80px" .value=${String(d.guard.min_on_minutes ?? 0)}
              @change=${(e: Event) => this.patch({ guard: { ...d.guard, min_on_minutes: Number((e.target as HTMLInputElement).value) } })} /></label>
          </div>`
        : nothing}
      ${adapter === "onoff" ? this.idleGuard(d) : nothing}
      <h3>${t("device.lead_actions")}</h3>
      <div class="muted">${t("device.lead_help")}</div>
      ${this.suggestions.length
        ? html`<div class="warn">${t("device.suggestions")}:
            ${this.suggestions.map((s) => html`<button @click=${() => this.patch({
              lead_actions: [...d.lead_actions, { target: { entity: s.entity_id }, action: s.action, lead_minutes: 30, verify: { entity: s.entity_id, state: "on", timeout_seconds: 60 } }],
            })}>${s.entity_id}</button>`)}</div>`
        : nothing}
      ${this.actionRows("lead_actions", d)}
      ${segToggle({ label: t("device.suspend_windows"), value: d.suspend_windows_during_native, onChange: (v) => this.patch({ suspend_windows_during_native: v }), trueText: t("toggle.yes"), falseText: t("toggle.no") })}<shabbatx-help topic="device_suspend_windows"></shabbatx-help>
      <h3>${t("device.exit_actions")}</h3>
      ${this.actionRows("exit_actions", d)}
      ${this.safety(d)}
      </details>
      <div class="row">
        <button class="primary" ?disabled=${!d.name.trim()} @click=${() => this.save()}>${t("settings.save")}</button>
        ${d.id
          ? html`<button @click=${() => this.run(() => this.api.call("device/test", { device_id: d.id }), t("settings.test_sent"))}>${t("settings.test")}</button>
              <button class="danger" @click=${() => this.deleteDevice()}>${t("settings.delete")}</button>`
          : nothing}
        <button @click=${() => this.showPreview()}>${t("device.preview")}</button>
      </div>
    </div>`;
  }

  private idleGuard(d: Draft) {
    const set = (changes: Record<string, any>) => this.patch({ guard: { ...d.guard, ...changes } });
    const sensor: string = d.guard.idle_entity ?? "";
    const unit = sensor ? (this.hass.states[sensor]?.attributes?.unit_of_measurement ?? "") : "";
    return html`<h3>${t("device.idle_title")}<shabbatx-help topic="device_idle"></shabbatx-help></h3>
      <div class="muted">${t("device.idle_help")}</div>
      ${d.id && this.snapshot?.devices.find((x) => x.id === d.id)?.waiting_idle ? html`<div class="warn">${t("device.idle_waiting_now")}</div>` : nothing}
      <div class="row">
        <label class="field">${t("device.idle_sensor")}
          <select @change=${(e: Event) => set({ idle_entity: (e.target as HTMLSelectElement).value })}>
            <option value="" ?selected=${!sensor}>${t("device.idle_none")}</option>
            ${this.powerSensors.map((p) => html`<option value=${p.entity_id} ?selected=${p.entity_id === sensor}>
              ${p.name}${p.unit ? ` (${p.unit})` : ""}${p.same_device ? " ★" : ""}</option>`)}
          </select></label>
        ${sensor
          ? html`<label class="field">${t("device.idle_below")} ${unit}<input type="number" min="0" step="any" style="width:80px"
                .value=${String(d.guard.idle_below ?? "")}
                @change=${(e: Event) => set({ idle_below: Number((e.target as HTMLInputElement).value) })} /></label>
              <label class="field">${t("device.idle_stable")}<input type="number" min="0" style="width:80px"
                .value=${String(d.guard.idle_stable_minutes ?? 5)}
                @change=${(e: Event) => set({ idle_stable_minutes: Number((e.target as HTMLInputElement).value) })} /></label>`
          : nothing}
      </div>`;
  }

  private picker() {
    const text = this.filter.toLowerCase();
    const matches = (f: Found) =>
      !text ||
      [f.entity_id, f.name, f.device_name, f.area, f.integration].some((v) => (v ?? "").toLowerCase().includes(text));
    // Home Assistant's own marks for "not something you operate": hidden, configuration, diagnostic
    const noise = (f: Found) => f.hidden || f.category !== null;
    const everything = this.found.filter(matches);
    const items = this.showAll ? everything : everything.filter((f) => !noise(f));
    const folded = everything.length - items.length;
    const groups = [...new Set(items.map((i) => i.adapter))];
    return html`<div class="card">
      <input placeholder=${t("device.search")} .value=${this.filter} @input=${(e: Event) => (this.filter = (e.target as HTMLInputElement).value)} />
      ${groups.map((group) => html`<h3>${t(`adapter.${group}`)}</h3>
        <ul class="pick">${items.filter((i) => i.adapter === group).map((item) => html`<li @click=${() => this.pick(item)}>
          ${item.name} <span class="muted">${item.area ? `${item.area} · ` : ""}${item.entity_id}</span>${item.in_use ? html` <span class="badge">${t("device.in_use")}</span>` : nothing}</li>`)}</ul>`)}
      ${folded > 0 || this.showAll
        ? html`<button @click=${() => (this.showAll = !this.showAll)}>${this.showAll ? t("device.hide_noise") : t("device.show_noise", { count: folded })}</button>`
        : nothing}
    </div>`;
  }

  private previewBox() {
    if (!this.preview) return nothing;
    return html`<div class="card"><h3>${t("device.preview")}</h3>
      ${this.previewProjected ? html`<div class="muted">${t("device.preview_projected")}</div>` : nothing}
      ${this.preview.length === 0 ? html`<div class="muted">${t("device.preview_empty")}</div>` : nothing}
      <table>${this.preview.map((e) => html`<tr>
        <td>${new Intl.DateTimeFormat(this.snapshot.ui_language || this.hass.language, { timeZone: this.snapshot.time_zone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(e.at))}</td>
        <td>${e.name}</td><td>${e.what}</td><td class="muted">${e.reason}</td></tr>`)}</table>
      <button @click=${() => (this.preview = null)}>${t("settings.close")}</button></div>`;
  }

  protected render() {
    const devices = this.snapshot.devices;
    return html`${this.feedback()}
      <div class=${this.hideList ? "" : "two"}>
        <div class="card" style=${this.hideList ? "display:none" : ""}>
          <ul class="pick">
            ${devices.map((d) => html`<li class=${this.draft?.id === d.id ? "selected" : ""} @click=${() => this.edit(d)}>
              ${d.name} <span @click=${(e: Event) => e.stopPropagation()}>${segToggle({ value: d.enabled, onChange: (v) => this.quickEnable(d, v), trueText: t("toggle.enabled"), falseText: t("toggle.disabled") })}</span><br /><span class="muted">${d.entity_id}</span></li>`)}
          </ul>
          <button @click=${() => this.startAdding()}>＋ ${t("device.add")}</button>
        </div>
        ${this.picking ? this.picker() : this.draft ? this.editor(this.draft) : html`<div class="card muted">${t("device.pick")}</div>`}
      </div>
      ${this.previewBox()}`;
  }
}

safeDefine("shabbatx-tab-devices", TabDevices);
