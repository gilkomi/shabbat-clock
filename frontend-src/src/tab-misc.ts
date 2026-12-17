import { fileButton } from "./file-button.ts";
import { friendlyName, logDetails } from "./names.ts";
import { safeDefine } from "./define.ts";
import { html, nothing } from "lit";
import { state } from "lit/decorators.js";
import { DEFAULT_DISPLAY, minuteOfDay, rangesToPins, type DialDisplay } from "./dial-logic.ts";
import "./entity-list.ts";
import { t } from "./i18n.ts";
import type { Option } from "./option-filter.ts";
import "./help-icon.ts";
import type { HelpTopic } from "./help-topics.ts";
import "./melody-section.ts";
import "./shabbat-dial.ts";
import { TabBase } from "./tab-base.ts";
import { segToggle } from "./toggle.ts";
import { moveKey, setHidden, idOf, kindOf } from "./order.ts";

// ----------------------------------------------------------------------- display
export class TabDisplay extends TabBase {
  private clockName(key: string): string {
    const id = idOf(key);
    const item = kindOf(key) === "zone"
      ? this.snapshot.zones.find((z) => z.id === id)
      : this.snapshot.devices.find((d) => d.id === id);
    return item ? friendlyName(this.hass?.states, item.name) : key;
  }

  private saveOrder(order: string[]) {
    return this.run(() => this.api.call("order/set", { order }), t("settings.saved"));
  }

  private saveHidden(hidden: string[]) {
    return this.run(() => this.api.call("visibility/set", { hidden }), t("settings.saved"));
  }

  /** Every clock in the order of the view page, with arrows and a Shown / Hidden switch. */
  private clockList() {
    const order = this.snapshot.order;
    const hidden = this.snapshot.hidden;
    return html`<div class="card">
      <h3>${t("order.title")}</h3>
      <p class="muted">${t("order.help")}</p>
      <table class="cards">
        ${order.map((key, index) => html`<tr>
          <td class="name">${this.clockName(key)} <span class="badge">${t(kindOf(key) === "zone" ? "order.zone" : "order.device")}</span></td>
          <td>
            <button ?disabled=${index === 0} aria-label=${t("order.up")} title=${t("order.up")}
              @click=${() => this.saveOrder(moveKey(order, key, -1))}>↑</button>
            <button ?disabled=${index === order.length - 1} aria-label=${t("order.down")} title=${t("order.down")}
              @click=${() => this.saveOrder(moveKey(order, key, 1))}>↓</button>
          </td>
          <td>${segToggle({ value: !hidden.includes(key), onChange: (v) => this.saveHidden(setHidden(hidden, key, !v)), trueText: t("order.shown"), falseText: t("order.hidden") })}</td>
        </tr>`)}
      </table>
    </div>`;
  }

  private async set(changes: Partial<DialDisplay>): Promise<void> {
    await this.run(() => this.api.call("display/set", { changes }), t("settings.saved"));
  }

  protected render() {
    const display = this.snapshot.display ?? DEFAULT_DISPLAY;
    const sample = rangesToPins([{ from: "17:00", to: "01:00" }]);
    const select = (label: string, key: keyof DialDisplay, options: Array<string | number>) => html`
      <label class="field">${label}
        <select @change=${(e: Event) => {
          const raw = (e.target as HTMLSelectElement).value;
          void this.set({ [key]: key === "grid_minutes" ? Number(raw) : raw } as Partial<DialDisplay>);
        }}>
          ${options.map((o) => html`<option value=${o} ?selected=${display[key] === o}>${t(`display.${key}.${o}`)}</option>`)}
        </select></label>`;
    return html`${this.feedback()}
      ${this.clockList()}
      <div class="card">
        <p class="muted">${t("display.help")}</p>
        <div class="row">
          ${select(t("display.zero"), "zero", ["top", "bottom"])}
          ${select(t("display.direction"), "direction", ["cw", "ccw"])}
          ${select(t("display.grid_minutes"), "grid_minutes", [15, 30])}
        </div>
        <shabbat-dial .pins=${sample} .display=${display} label=${t("display.sample")}
          .nowMinute=${minuteOfDay(new Date(this.snapshot.now), this.snapshot.time_zone)}></shabbat-dial>
      </div>`;
  }
}
safeDefine("shabbat-tab-display", TabDisplay);

// ----------------------------------------------------------------------- phones
export class TabPhones extends TabBase {
  @state() private discovered: any[] = [];
  @state() private phones: any[] = [];

  connectedCallback(): void {
    super.connectedCallback();
    void this.load();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has("api") && this.api && this.phones.length === 0) void this.load();
  }

  private async load(): Promise<void> {
    if (!this.api) return;
    await this.run(async () => {
      this.phones = await this.api.call("phone/list");
      this.discovered = await this.api.call("phone/discover");
    });
  }

  private async save(phone: any): Promise<void> {
    if (await this.run(() => this.api.call("phone/save", { phone }), t("settings.saved"))) await this.load();
  }

  protected render() {
    return html`${this.feedback()}
      <div class="card">
        <p class="muted">${t("phone.language_note")}</p>
        <table class="cards">
          <tr><th>${t("settings.name")}</th><th>${t("phone.notify")}</th><th>${t("phone.presence")}</th><th></th></tr>
          ${this.phones.map((p) => html`<tr>
            <td class="name">${p.name}</td>
            <td data-label=${t("phone.notify")}>${segToggle({ value: p.receive_notifications, onChange: (v) => this.save({ ...p, receive_notifications: v }), trueText: t("toggle.yes"), falseText: t("toggle.no") })}</td>
            <td data-label=${t("phone.presence")}>${segToggle({ value: p.counts_for_presence, onChange: (v) => this.save({ ...p, counts_for_presence: v }), trueText: t("toggle.yes"), falseText: t("toggle.no") })}</td>
            <td class="actions">
              <button @click=${() => this.run(() => this.api.call("phone/test_notify", { phone_id: p.id }), t("settings.test_sent"))}>${t("settings.test")}</button>
              <button class="danger" @click=${async () => {
                if (confirm(t("settings.confirm_delete", { name: p.name })) && (await this.run(() => this.api.call("phone/remove", { phone_id: p.id })))) await this.load();
              }}>${t("settings.delete")}</button>
            </td></tr>`)}
        </table>
      </div>
      ${this.discovered.length
        ? html`<div class="card"><h3>${t("phone.discovered")}</h3>
            ${this.discovered.map((p) => html`<div class="row">${p.name}
              <button @click=${() => this.save(p)}>＋ ${t("phone.add")}</button></div>`)}</div>`
        : nothing}`;
  }
}
safeDefine("shabbat-tab-phones", TabPhones);

// ----------------------------------------------------------------------- away
export class TabAway extends TabBase {
  @state() private preview: any = null;

  connectedCallback(): void {
    super.connectedCallback();
    void this.load();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has("api") && this.api && !this.preview) void this.load();
  }

  private async load(): Promise<void> {
    if (!this.api) return;
    await this.run(async () => {
      this.preview = await this.api.call("away/preview");
    });
  }

  private async change(changes: Record<string, unknown>): Promise<void> {
    if (await this.run(() => this.api.call("set_settings", { changes }), t("settings.saved"))) await this.load();
  }

  protected render() {
    const s = this.snapshot.settings!;
    return html`${this.feedback()}
      <div class="card">
        <p class="muted">${t("away.help")}</p>
        <div class="row">
          ${segToggle({ label: t("away.off_all"), value: s.away_off_all_lights, onChange: (v) => this.change({ away_off_all_lights: v }), trueText: t("toggle.yes"), falseText: t("toggle.no") })}
          <label class="field">${t("away.timing")}
            <select @change=${(e: Event) => this.change({ away_timing: (e.target as HTMLSelectElement).value })}>
              ${["on_entry", "on_decision"].map((v) => html`<option value=${v} ?selected=${s.away_timing === v}>${t(`away.timing.${v}`)}</option>`)}
            </select></label>
        </div>
        ${this.preview
          ? html`<h3>${t("away.preview")}</h3>
              ${Object.entries(this.preview.rooms as Record<string, string[]>).map(([room, lights]) => html`<div><strong>${room || "—"}</strong>
                <span class="muted">${lights.map((id) => friendlyName(this.hass?.states, id)).join(", ")}</span></div>`)}
              ${this.preview.protected.length ? html`<div class="muted">${t("away.protected")}: ${this.preview.protected.map((id: string) => friendlyName(this.hass?.states, id)).join(", ")}</div>` : nothing}`
          : nothing}
        <h3>${t("away.devices")}</h3>
        ${this.snapshot.devices.map((d) => html`<div><bdi>${friendlyName(this.hass?.states, d.name)}</bdi>: <span class="badge">${t(`device.opt.${d.away_action}`)}</span></div>`)}
      </div>`;
  }
}
safeDefine("shabbat-tab-away", TabAway);

// ----------------------------------------------------------------------- checklist
export class TabChecklist extends TabBase {
  private async move(uid: string, delta: number): Promise<void> {
    const uids = this.snapshot.checklist.map((i) => i.uid);
    const index = uids.indexOf(uid);
    const target = index + delta;
    if (target < 0 || target >= uids.length) return;
    [uids[index], uids[target]] = [uids[target], uids[index]];
    await this.run(() => this.api.call("todo/reorder", { uids }));
  }

  protected render() {
    return html`${this.feedback()}
      <div class="card">
        <table>
          ${this.snapshot.checklist.map((item) => html`<tr>
            <td><input style="width:100%" .value=${item.summary}
              @change=${(e: Event) => this.run(() => this.api.call("todo/update", { uid: item.uid, summary: (e.target as HTMLInputElement).value }))} /></td>
            <td>
              <button @click=${() => this.move(item.uid, -1)}>↑</button>
              <button @click=${() => this.move(item.uid, 1)}>↓</button>
              <button class="danger" @click=${() => this.run(() => this.api.call("todo/delete", { uid: item.uid }))}>✕</button>
            </td></tr>`)}
        </table>
        <form @submit=${(e: Event) => {
          e.preventDefault();
          const input = (e.currentTarget as HTMLFormElement).querySelector<HTMLInputElement>("input[name=item]");
          if (!input) return;
          if (input.value.trim()) void this.run(() => this.api.call("todo/add", { summary: input.value })).then(() => (input.value = ""));
        }}>
          <input name="item" placeholder=${t("view.add_item")} />
        </form>
        <div class="row">
          ${segToggle({ label: t("checklist.reset_on_exit"), value: this.snapshot.settings!.reset_checklist_on_exit, onChange: (v) => this.run(() => this.api.call("set_settings", { changes: { reset_checklist_on_exit: v } })), trueText: t("toggle.yes"), falseText: t("toggle.no") })}
          <button @click=${() => this.run(() => this.api.call("todo/reset"), t("settings.done"))}>${t("checklist.reset_now")}</button>
        </div>
      </div>`;
  }
}
safeDefine("shabbat-tab-checklist", TabChecklist);

// ----------------------------------------------------------------------- users
export class TabUsers extends TabBase {
  @state() private users: any[] = [];
  @state() private defaultRole = "viewer";

  connectedCallback(): void {
    super.connectedCallback();
    void this.load();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has("api") && this.api && this.users.length === 0) void this.load();
  }

  private async load(): Promise<void> {
    if (!this.api) return;
    await this.run(async () => {
      const result = await this.api.call<{ users: any[]; default_role: string }>("users/list");
      this.users = result.users;
      this.defaultRole = result.default_role;
    });
  }

  protected render() {
    const roles = ["member", "viewer", "none"];
    return html`${this.feedback()}
      <div class="card">
        <p class="muted">${t("users.help")}</p>
        <table class="cards">
          <tr><th>${t("settings.name")}</th><th>${t("users.role")}</th><th>${t("users.language")}</th></tr>
          ${this.users.map((u) => html`<tr><td class="name">${u.name}</td><td data-label=${t("users.role")}>
            ${u.ha_admin
              ? html`<span class="badge">${t("role.admin")}</span> <span class="muted">${t("users.ha_admin")}</span>`
              : html`<select @change=${async (e: Event) => {
                  if (await this.run(() => this.api.call("users/set_role", { user: u.id, role: (e.target as HTMLSelectElement).value }), t("settings.saved"))) await this.load();
                }}>${roles.map((r) => html`<option value=${r} ?selected=${u.role === r}>${t(`role.${r}`)}</option>`)}</select>`}
          </td><td data-label=${t("users.language")}>
            <select @change=${async (e: Event) => {
              if (await this.run(() => this.api.call("users/set_language", { user: u.id, language: (e.target as HTMLSelectElement).value }), t("settings.saved"))) await this.load();
            }}>
              <option value="auto" ?selected=${(u.language ?? "auto") === "auto"}>${t("lang.auto")}</option>
              ${this.snapshot.available_languages.map((code) => html`<option value=${code} ?selected=${u.language === code}>${code}</option>`)}
            </select>
          </td></tr>`)}
        </table>
        <div class="row">
          <label class="field">${t("users.default_role")}
            <select @change=${async (e: Event) => {
              if (await this.run(() => this.api.call("users/set_default", { role: (e.target as HTMLSelectElement).value }), t("settings.saved"))) await this.load();
            }}>${roles.map((r) => html`<option value=${r} ?selected=${this.defaultRole === r}>${t(`role.${r}`)}</option>`)}</select></label>
        </div>
        <p class="muted">${t("users.none_note")}</p>
      </div>`;
  }
}
safeDefine("shabbat-tab-users", TabUsers);

// ----------------------------------------------------------------------- general settings
const NUMBERS: Array<[string, number, number, number]> = [
  ["ask_hours_before", 0, 48, 0.5],
  ["checklist_minutes_before", 0, 240, 5],
  ["preflight_minutes_before", 0, 720, 5],
  ["entry_offset_min", -60, 60, 1],
  ["exit_offset_min", -60, 120, 1],
  ["away_confirm_minutes", 0, 240, 5],
];

const s_suspended = (snapshot: { settings?: Record<string, any> }): string[] =>
  (snapshot.settings?.suspend_automations as string[] | undefined) ?? [];

export class TabGeneral extends TabBase {
  @state() private automations: Option[] = [];

  connectedCallback(): void {
    super.connectedCallback();
    void this.loadAutomations();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has("api") && this.api && this.automations.length === 0) void this.loadAutomations();
  }

  private async loadAutomations(): Promise<void> {
    if (!this.api) return;
    await this.run(async () => {
      const items = await this.api.call<
        Array<{ registry_id: string; entity_id: string; name: string }>
      >("automation/list");
      this.automations = items.map((a) => ({ id: a.registry_id, name: a.name, sub: a.entity_id }));
    });
  }

  private change(changes: Record<string, unknown>): Promise<boolean> {
    return this.run(
      () => this.api.call("set_settings", { changes, expected_revision: this.snapshot.settings!.revision }),
      t("settings.saved"),
    );
  }

  protected render() {
    const s = this.snapshot.settings!;
    return html`${this.feedback()}
      <div class="card">
        <h3>${t("general.section_timing")}</h3>
        <div class="fields">
          ${NUMBERS.map(([key, min, max, step]) => html`<label class="field">${t(`general.${key}`)}<shabbat-help .topic=${key as HelpTopic}></shabbat-help>
            <input type="number" min=${min} max=${max} step=${step} style="width:110px" .value=${String(s[key])}
              @change=${(e: Event) => this.change({ [key]: Number((e.target as HTMLInputElement).value) })} /></label>`)}
        </div>
        <h3>${t("general.section_behavior")}</h3>
        <div class="fields">
          <label class="field">${t("general.no_answer_policy")}<shabbat-help topic="no_answer_policy"></shabbat-help>
            <select @change=${(e: Event) => this.change({ no_answer_policy: (e.target as HTMLSelectElement).value })}>
              ${["safe", "home", "away"].map((v) => html`<option value=${v} ?selected=${s.no_answer_policy === v}>${t(`general.policy.${v}`)}</option>`)}
            </select></label>
          <label class="field">${t("general.restart_policy")}<shabbat-help topic="restart_policy"></shabbat-help>
            <select @change=${(e: Event) => this.change({ restart_policy: (e.target as HTMLSelectElement).value })}>
              ${["keep", "reapply"].map((v) => html`<option value=${v} ?selected=${s.restart_policy === v}>${t(`general.restart.${v}`)}</option>`)}
            </select></label>
          <label class="field">${t("general.entry_alert")}
            <select @change=${(e: Event) => this.change({ entry_failure_alert: (e.target as HTMLSelectElement).value })}>
              ${["all", "failed", "off"].map((v) => html`<option value=${v} ?selected=${(s.entry_failure_alert ?? "all") === v}>${t(`general.entry_alert.${v}`)}</option>`)}
            </select></label>
          ${segToggle({ label: t("general.quiet"), value: s.quiet_during_shabbat, onChange: (v) => this.change({ quiet_during_shabbat: v }), trueText: t("toggle.yes"), falseText: t("toggle.no") })}<shabbat-help topic="quiet"></shabbat-help>
        </div>
        <h3>${t("general.suspend_automations")}<shabbat-help topic="suspend_automations"></shabbat-help></h3>
        <p class="muted">${t("general.suspend_help")}</p>
        <shabbat-entity-list
          .options=${this.automations}
          .value=${s_suspended(this.snapshot)}
          @value-changed=${(e: CustomEvent) => this.change({ suspend_automations: e.detail.value })}
        ></shabbat-entity-list>
        <shabbat-melody-section .api=${this.api} .snapshot=${this.snapshot} .hass=${this.hass}></shabbat-melody-section>
      </div>`;
  }
}
safeDefine("shabbat-tab-general", TabGeneral);

// ----------------------------------------------------------------------- diagnostics
export class TabDiagnostics extends TabBase {
  @state() private report: any = null;
  @state() private log: any[] = [];
  private userNames: Record<string, string> = {};

  private async loadLog(): Promise<void> {
    await this.run(async () => {
      this.log = (await this.api.call<any[]>("log", { limit: 100 })).reverse();
      try {
        const { users } = await this.api.call<{ users: { id: string; name: string }[] }>("users/list");
        this.userNames = Object.fromEntries(users.map((u) => [u.id, u.name]));
      } catch {
        this.userNames = {}; // the ids stay as they are
      }
    });
  }

  private async download(): Promise<void> {
    const config = await this.api.call("config/export");
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "shabbat-clock.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  private async upload(file: File): Promise<void> {
    if (!confirm(t("diag.confirm_import"))) return;
    const config = JSON.parse(await file.text());
    await this.run(() => this.api.call("config/import", { config }), t("settings.saved"));
  }

  protected render() {
    const s = this.snapshot.settings!;
    return html`${this.feedback()}
      <div class="card">
        ${segToggle({ label: t("diag.dry_run"), value: s.dry_run, onChange: (v) => this.run(() => this.api.call("set_settings", { changes: { dry_run: v } }), t("settings.saved")), trueText: t("field.on.true"), falseText: t("field.on.false") })}
        <p class="muted">${t("diag.dry_run_help")}</p>
        <div class="row">
          <button class="primary" @click=${() => this.run(async () => { this.report = await this.api.call("preflight"); })}>${t("diag.run_preflight")}</button>
          <button @click=${() => this.loadLog()}>${t("diag.show_log")}</button>
          <button @click=${() => this.download()}>${t("diag.export")}</button>
          <label class="inline"><span class="muted">${t("diag.import")}</span>
            ${fileButton({ label: t("file.choose"), accept: "application/json", onFile: (file) => void this.upload(file) })}</label>
        </div>
        ${this.report
          ? html`<h3>${this.report.ok ? t("diag.all_ok") : t("diag.problems")}</h3>
              <ul>${this.report.problems.map((p: any) => html`<li>${t(`preflight.${p.code}`)} ${p.detail ? html`<span class="muted">${p.detail}</span>` : nothing}</li>`)}</ul>
              ${this.report.unassigned_lights.length ? html`<div class="muted">${t("diag.unassigned")}: ${this.report.unassigned_lights.join(", ")}</div>` : nothing}`
          : nothing}
        ${this.log.length
          ? html`<table class="cards log">${this.log.map((e) => html`<tr><td class="muted">${new Date(e.ts).toLocaleString(this.snapshot.ui_language || this.hass.language, { timeZone: this.snapshot.time_zone })}</td><td class="name" title=${e.event}>${e.event.replaceAll("_", " ")}</td>
              <td class="muted">${logDetails(e, this.userNames)}</td></tr>`)}</table>`
          : nothing}
      </div>`;
  }
}
safeDefine("shabbat-tab-diagnostics", TabDiagnostics);
