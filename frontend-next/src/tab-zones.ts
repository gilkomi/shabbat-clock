import "./help-icon.ts";
import { safeDefine } from "./define.ts";
import { html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { ZoneView } from "./api.ts";
import {
  DEFAULT_DISPLAY,
  PRESETS,
  SLOTS,
  minuteOfDay,
  onCount,
  pinsToRanges,
  rangesToPins,
} from "./dial-logic.ts";
import { t } from "./i18n.ts";
import "./shabbat-dial.ts";
import { TabBase } from "./tab-base.ts";
import { segToggle } from "./toggle.ts";

interface Draft {
  id: string | null;
  revision: number | null;
  name: string;
  enabled: boolean;
  mode: "schedule" | "always_on";
  entry_behavior: string;
  exit_action: string;
  skip_behavior: string;
  pins: boolean[];
  rooms: string[];
}

interface RoomRow {
  id: string;
  name: string;
  zone: string | null;
}

interface LightRow {
  entity_id: string;
  registry_id: string;
  name: string;
  room: string | null;
  zone: string | null;
  override: string | null | "__none__";
}

const blank = (): Draft => ({
  id: null,
  revision: null,
  name: "",
  enabled: true,
  mode: "schedule",
  entry_behavior: "follow_dial",
  exit_action: "none",
  skip_behavior: "off",
  pins: rangesToPins([{ from: "17:00", to: "01:00" }]),
  rooms: [],
});

const fromZone = (zone: ZoneView): Draft => ({
  id: zone.id,
  revision: zone.revision,
  name: zone.name,
  enabled: zone.enabled,
  mode: zone.mode,
  entry_behavior: zone.entry_behavior,
  exit_action: zone.exit_action,
  skip_behavior: zone.skip_behavior,
  pins: rangesToPins(zone.on_ranges),
  rooms: [...zone.rooms],
});

export class TabZones extends TabBase {
  @property() selectId = "";
  @state() private draft: Draft | null = null;
  /** Set by the combined clocks tab: its own list replaces this one. */
  @property({ type: Boolean }) hideList = false;
  @property({ type: Boolean }) openNew = false;
  @state() private rooms: RoomRow[] = [];
  @state() private lights: LightRow[] = [];

  connectedCallback(): void {
    super.connectedCallback();
    void this.reload();
  }

  private async reload(): Promise<void> {
    if (!this.api) return;
    await this.run(async () => {
      this.rooms = await this.api.call<RoomRow[]>("room/list");
      this.lights = await this.api.call<LightRow[]>("light/list");
    });
  }

  protected firstUpdated(): void {
    if (this.openNew && !this.draft) this.select(null);
  }

  protected updated(changed: Map<string, unknown>): void {
    if (this.selectId && !this.draft) {
      const wanted = this.snapshot?.zones.find((z) => z.id === this.selectId);
      if (wanted) this.select(wanted);
    }
    if (changed.has("api") && this.api && this.rooms.length === 0) void this.reload();
  }

  private select(zone: ZoneView | null): void {
    this.draft = zone ? fromZone(zone) : blank();
    this.notice = "";
  }

  private patch(changes: Partial<Draft>): void {
    if (this.draft) this.draft = { ...this.draft, ...changes };
  }

  private async save(): Promise<void> {
    const draft = this.draft!;
    const fields = {
      name: draft.name,
      enabled: draft.enabled,
      mode: draft.mode,
      entry_behavior: draft.entry_behavior,
      exit_action: draft.exit_action,
      skip_behavior: draft.skip_behavior,
      on_ranges: pinsToRanges(draft.pins),
    };
    const ok = await this.run(async () => {
      const saved = await this.api.call<ZoneView>("zone/save", {
        ...(draft.id ? { zone_id: draft.id, expected_revision: draft.revision } : {}),
        fields,
        rooms: draft.rooms,
      });
      this.draft = fromZone(saved);
      await this.reload();
    }, t("settings.saved"));
    if (!ok) return;
  }

  /** Switch a zone on or off for good, straight from the list (no need to open it or skip it each Shabbat). */
  private async quickEnable(zone: ZoneView, enabled: boolean): Promise<void> {
    await this.run(async () => {
      const saved = await this.api.call<ZoneView>("zone/save", {
        zone_id: zone.id,
        expected_revision: zone.revision,
        fields: { enabled },
      });
      if (this.draft?.id === zone.id) this.draft = fromZone(saved);
      await this.reload();
    }, t("settings.saved"));
  }

  private async deleteZone(): Promise<void> {
    if (!this.draft?.id || !confirm(t("settings.confirm_delete", { name: this.draft.name }))) return;
    await this.run(async () => {
      await this.api.call("zone/delete", { zone_id: this.draft!.id });
      this.draft = null;
      await this.reload();
    });
  }

  private toggleRoom(room: RoomRow, on: boolean): void {
    if (!this.draft) return;
    const rooms = on ? [...this.draft.rooms, room.id] : this.draft.rooms.filter((r) => r !== room.id);
    this.patch({ rooms });
  }

  private roomOwner(room: RoomRow): string | null {
    const owner = this.snapshot.zones.find((z) => z.rooms.includes(room.id));
    return owner && owner.id !== this.draft?.id ? owner.name : null;
  }

  private lightOverride(light: LightRow, zone: string): void {
    const clear = zone === "";
    void this.run(async () => {
      await this.api.call("light/assign", {
        light: light.registry_id,
        zone: clear ? null : zone === "__none__" ? null : zone,
        clear,
      });
      await this.reload();
    });
  }

  private editor(draft: Draft) {
    const display = this.snapshot.display ?? DEFAULT_DISPLAY;
    const cycle = this.snapshot.cycle;
    const locked = draft.mode === "always_on" ? t("view.always_on") : "";
    const hours = onCount(draft.pins) / 4;
    const myLights = this.lights.filter((l) => l.zone === draft.id && draft.id);
    return html`<div class="card">
      <div class="row">
        <label class="field"
          >${t("settings.name")}
          <input .value=${draft.name} @input=${(e: Event) => this.patch({ name: (e.target as HTMLInputElement).value })}
        /></label>
        ${segToggle({ value: draft.enabled, onChange: (v) => this.patch({ enabled: v }), trueText: t("toggle.enabled"), falseText: t("toggle.disabled") })}
        <label class="field"
          >${t("zone.mode")}<shabbatx-help topic="zone_mode"></shabbatx-help>
          <select .value=${draft.mode} @change=${(e: Event) => this.patch({ mode: (e.target as HTMLSelectElement).value as Draft["mode"] })}>
            <option value="schedule" ?selected=${draft.mode === "schedule"}>${t("zone.mode.schedule")}</option>
            <option value="always_on" ?selected=${draft.mode === "always_on"}>${t("zone.mode.always_on")}</option>
          </select></label
        >
      </div>
      <div class="two">
        <div>
          <shabbatx-dial
            editable
            .pins=${draft.pins}
            .display=${display}
            .nowMinute=${minuteOfDay(new Date(this.snapshot.now), this.snapshot.time_zone)}
            .entryMinute=${cycle ? minuteOfDay(new Date(cycle.entry_at), this.snapshot.time_zone) : null}
            .exitMinute=${cycle ? minuteOfDay(new Date(cycle.exit_at), this.snapshot.time_zone) : null}
            .label=${draft.name || t("settings.new_zone")}
            .subLabel=${t("settings.hours_on", { hours })}
            .locked=${locked}
            @pins-changed=${(e: CustomEvent) => this.patch({ pins: e.detail.pins })}
          ></shabbatx-dial>
          <div class="row">
            ${(["allOn", "allOff", "invert", "offNight", "eveningUntilMidnight"] as const).map(
              (name) => html`<button ?disabled=${!!locked}
                @click=${() => this.patch({ pins: PRESETS[name](draft.pins) })}>${t(`preset.${name}`)}</button>`,
            )}
          </div>
          <div class="muted">
            ${pinsToRanges(draft.pins).map((r) => `${r.from}–${r.to}`).join(" · ") || t("settings.always_off")}
          </div>
        </div>
        <div>
          <details class="adv">
          <summary>${t("adv.title")}</summary>
          <div class="muted">${t("adv.help")}</div>
          <div class="row">
            <label class="field"
              >${t("zone.entry_behavior")}<shabbatx-help topic="zone_entry"></shabbatx-help>
              <select @change=${(e: Event) => this.patch({ entry_behavior: (e.target as HTMLSelectElement).value })}>
                ${["follow_dial", "on", "off"].map(
                  (v) => html`<option value=${v} ?selected=${draft.entry_behavior === v}>${t(`zone.entry.${v}`)}</option>`,
                )}
              </select></label
            >
            <label class="field"
              >${t("zone.exit_action")}<shabbatx-help topic="zone_exit"></shabbatx-help>
              <select @change=${(e: Event) => this.patch({ exit_action: (e.target as HTMLSelectElement).value })}>
                ${["none", "on", "off"].map(
                  (v) => html`<option value=${v} ?selected=${draft.exit_action === v}>${t(`zone.exit.${v}`)}</option>`,
                )}
              </select></label
            >
            <label class="field"
              >${t("zone.skip_behavior")}<shabbatx-help topic="zone_skip"></shabbatx-help>
              <select @change=${(e: Event) => this.patch({ skip_behavior: (e.target as HTMLSelectElement).value })}>
                ${["off", "none"].map(
                  (v) => html`<option value=${v} ?selected=${draft.skip_behavior === v}>${t(`zone.skip.${v}`)}</option>`,
                )}
              </select></label
            >
          </div>
          </details>
          <h3>${t("settings.rooms")}</h3>
          <div class="row">
            ${this.rooms.map((room) => {
              const owner = this.roomOwner(room);
              return html`<label class="inline" title=${owner ? t("settings.room_taken", { zone: owner }) : ""}>
                <input type="checkbox" .checked=${draft.rooms.includes(room.id)} ?disabled=${!!owner}
                  @change=${(e: Event) => this.toggleRoom(room, (e.target as HTMLInputElement).checked)} />
                ${room.name}${owner ? html` <span class="muted">(${owner})</span>` : nothing}</label
              >`;
            })}
          </div>
          ${myLights.length
            ? html`<h3>${t("settings.lights")}</h3>
                <div class="muted">${myLights.map((l) => l.name).join(", ")}</div>`
            : nothing}
          ${this.hideList && draft.id
            ? html`<details class="adv">
                <summary>${t("zone.lights_adv")}</summary>
                <div class="muted">${t("zone.lights_adv_help")}</div>
                ${this.lightTable(this.lights.filter((l) => l.zone === draft.id || l.zone === null), true)}
              </details>`
            : nothing}
        </div>
      </div>
      <div class="row">
        <button class="primary" ?disabled=${!draft.name.trim()} @click=${() => this.save()}>${t("settings.save")}</button>
        ${draft.id
          ? html`<button @click=${() => this.run(() => this.api.call("zone/test", { zone_id: draft.id }), t("settings.test_sent"))}>
                ${t("settings.test")}</button
              ><button class="danger" @click=${() => this.deleteZone()}>${t("settings.delete")}</button>`
          : nothing}
      </div>
    </div>`;
  }

  private lightTable(rows: LightRow[] = this.lights, inline = false) {
    if (rows.length === 0) return nothing;
    const zones = this.snapshot.zones;
    return html`<div class=${inline ? "" : "card"}>
      ${inline ? nothing : html`<h3>${t("settings.lights_table")}</h3>`}
      <table>
        <tr><th>${t("settings.light")}</th><th>${t("settings.room")}</th><th>${t("settings.zone")}</th></tr>
        ${rows.map((light) => {
          const value = light.override === "__none__" ? "" : light.override === null ? "__none__" : light.override;
          return html`<tr>
            <td>${light.name}</td>
            <td>${light.room ?? html`<span class="warn">${t("settings.no_room")}</span>`}</td>
            <td>
              <select @change=${(e: Event) => this.lightOverride(light, (e.target as HTMLSelectElement).value)}>
                <option value="" ?selected=${value === ""}>${light.room ? t("settings.by_room") : "—"}</option>
                <option value="__none__" ?selected=${value === "__none__"}>${t("settings.no_zone")}</option>
                ${zones.map((z) => html`<option value=${z.id} ?selected=${value === z.id}>${z.name}</option>`)}
              </select>
            </td>
          </tr>`;
        })}
      </table>
    </div>`;
  }

  protected render() {
    const zones = this.snapshot.zones;
    return html`${this.feedback()}
      <div class=${this.hideList ? "" : "two"}>
        <div class="card" style=${this.hideList ? "display:none" : ""}>
          <ul class="pick">
            ${zones.map(
              (zone) => html`<li class=${this.draft?.id === zone.id ? "selected" : ""} @click=${() => this.select(zone)}>
                ${zone.name} <span @click=${(e: Event) => e.stopPropagation()}>${segToggle({ value: zone.enabled, onChange: (v) => this.quickEnable(zone, v), trueText: t("toggle.enabled"), falseText: t("toggle.disabled") })}</span>
              </li>`,
            )}
          </ul>
          <button @click=${() => this.select(null)}>＋ ${t("settings.new_zone")}</button>
        </div>
        ${this.draft ? this.editor(this.draft) : html`<div class="card muted">${t("settings.pick_zone")}</div>`}
      </div>
      ${this.hideList ? nothing : this.lightTable()}`;
  }
}

safeDefine("shabbatx-tab-zones", TabZones);
export const _slots = SLOTS;
