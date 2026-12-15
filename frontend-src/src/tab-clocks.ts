import { html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { safeDefine } from "./define.ts";
import { adapterOf } from "./device-fields.ts";
import { groupClocks, type ClockGroup, type ClockKind, type ClockRow, type GroupBy } from "./clocks-list.ts";
import { t } from "./i18n.ts";
import { TabBase } from "./tab-base.ts";
import { segToggle } from "./toggle.ts";
import "./help-icon.ts";
import "./tab-devices.ts";
import "./tab-zones.ts";

const STORAGE_KEY = "shabbat_clock_clocks_group_by";

interface Selected {
  kind: ClockKind;
  id: string; // "" = a new one
  serial: number;
}

/** One list for every clock, lights and devices together; the existing editors open beside it. */
export class TabClocks extends TabBase {
  @property() selectKind: ClockKind | "" = "";
  @property() selectId = "";
  @state() private by: GroupBy = "room";
  @state() private selected: Selected | null = null;
  @state() private choosingNew = false;
  private serial = 0;

  connectedCallback(): void {
    super.connectedCallback();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "room" || saved === "type") this.by = saved;
    } catch {
      /* the browser may refuse storage: keep the default */
    }
    if (this.selectKind && this.selectId) this.open(this.selectKind, this.selectId);
  }

  private setBy(by: GroupBy): void {
    this.by = by;
    try {
      localStorage.setItem(STORAGE_KEY, by);
    } catch {
      /* ignore */
    }
  }

  private open(kind: ClockKind, id: string): void {
    this.choosingNew = false;
    this.selected = { kind, id, serial: ++this.serial };
  }

  private areaName(areaId: string | undefined): string[] {
    if (!areaId) return [];
    const areas = (this.hass as any).areas as Record<string, { name?: string }> | undefined;
    return [areas?.[areaId]?.name ?? areaId];
  }

  private deviceRooms(entityId: string | null): string[] {
    if (!entityId) return [];
    const hass = this.hass as any;
    const entity = hass.entities?.[entityId];
    const device = entity?.device_id ? hass.devices?.[entity.device_id] : undefined;
    return this.areaName(entity?.area_id ?? device?.area_id);
  }

  private rows(): ClockRow[] {
    const zones: ClockRow[] = this.snapshot.zones.map((z) => {
      const rooms = (z.rooms ?? []).flatMap((r) => this.areaName(r));
      return { kind: "zone", id: z.id, name: z.name, enabled: z.enabled, type: "lights", rooms, sub: rooms.join(", ") };
    });
    const devices: ClockRow[] = this.snapshot.devices.map((d) => ({
      kind: "device",
      id: d.id,
      name: d.name,
      enabled: d.enabled,
      type: d.cycle ? "cycle" : (adapterOf(d.entity_id) ?? "onoff"),
      rooms: this.deviceRooms(d.entity_id),
      sub: d.entity_id ?? "",
    }));
    return [...zones, ...devices];
  }

  private async quickEnable(row: ClockRow, enabled: boolean): Promise<void> {
    const item =
      row.kind === "zone"
        ? this.snapshot.zones.find((z) => z.id === row.id)
        : this.snapshot.devices.find((d) => d.id === row.id);
    if (!item) return;
    const ok = await this.run(
      () =>
        this.api.call(row.kind === "zone" ? "zone/save" : "device/save", {
          [row.kind === "zone" ? "zone_id" : "device_id"]: row.id,
          expected_revision: item.revision,
          fields: { enabled },
        }),
      t("settings.saved"),
    );
    // an editor that is open on this clock must reload, or its next save is refused as stale
    if (ok && this.selected?.id === row.id && this.selected.kind === row.kind) {
      this.selected = { ...this.selected, serial: ++this.serial };
    }
  }

  private groupTitle(group: ClockGroup): string {
    if (group.type === "lights") return t("clocks.lights");
    if (group.type) return t(`adapter.${group.type}`);
    return group.room ?? t("clocks.other_room");
  }

  private startNew(kind: ClockKind): void {
    this.choosingNew = false;
    this.selected = { kind, id: "", serial: ++this.serial };
  }

  private list() {
    const groups = groupClocks(this.rows(), this.by);
    const isSelected = (row: ClockRow) => this.selected?.kind === row.kind && this.selected.id === row.id;
    return html`<div class="card">
      <div class="row">
        ${segToggle({
          label: t("clocks.group_by"),
          value: this.by === "room",
          onChange: (v) => this.setBy(v ? "room" : "type"),
          trueText: t("clocks.by_room"),
          falseText: t("clocks.by_type"),
        })}<shabbat-help topic="group_by"></shabbat-help>
      </div>
      ${groups.map(
        (g) => html`<h3>${this.groupTitle(g)}</h3>
          <ul class="pick">
            ${g.rows.map(
              (row) => html`<li class=${isSelected(row) ? "selected" : ""} @click=${() => this.open(row.kind, row.id)}>
                ${row.name}
                <span @click=${(e: Event) => e.stopPropagation()}>${segToggle({
                  value: row.enabled,
                  onChange: (v) => this.quickEnable(row, v),
                  trueText: t("toggle.enabled"),
                  falseText: t("toggle.disabled"),
                })}</span>
                ${row.sub ? html`<br /><span class="muted">${row.sub}</span>` : nothing}
              </li>`,
            )}
          </ul>`,
      )}
      ${this.choosingNew
        ? html`<div class="card">
            <h3>${t("clocks.new_question")}</h3>
            <div class="row">
              <button @click=${() => this.startNew("zone")}>${t("clocks.new_zone")}</button>
              <button @click=${() => this.startNew("device")}>${t("clocks.new_device")}</button>
            </div>
          </div>`
        : html`<button @click=${() => (this.choosingNew = true)}>＋ ${t("clocks.new")}</button>`}
    </div>`;
  }

  /** Whether the clock being edited (or a new one) is still there. */
  private hasEditor(): boolean {
    const sel = this.selected;
    if (!sel) return false;
    return (
      sel.id === "" ||
      (sel.kind === "zone"
        ? this.snapshot.zones.some((z) => z.id === sel.id)
        : this.snapshot.devices.some((d) => d.id === sel.id))
    );
  }

  private editor() {
    const sel = this.selected;
    if (!sel || !this.hasEditor()) return html`<div class="card muted">${t("clocks.pick")}</div>`;
    const key = `${sel.kind}:${sel.id}:${sel.serial}`;
    return keyed(
      key,
      sel.kind === "zone"
        ? html`<shabbat-tab-zones hideList .openNew=${sel.id === ""} .selectId=${sel.id}
            .api=${this.api} .snapshot=${this.snapshot} .hass=${this.hass}></shabbat-tab-zones>`
        : html`<shabbat-tab-devices hideList .openNew=${sel.id === ""} .selectId=${sel.id}
            .api=${this.api} .snapshot=${this.snapshot} .hass=${this.hass}></shabbat-tab-devices>`,
    );
  }

  private closeEditor(): void {
    this.selected = null;
  }

  protected render() {
    // On a phone the editor is a full-screen sheet over the list (nobody should have to scroll
    // past the whole list to find it); on a wide screen it stays beside the list.
    const editing = this.hasEditor();
    return html`${this.feedback()}
      <div class="two">
        ${this.list()}
        ${editing
          ? html`<div class="sheet" role="dialog" aria-modal="true" @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this.closeEditor()}>
              <div class="sheet-bar"><button @click=${() => this.closeEditor()}>✕ ${t("settings.close")}</button></div>
              ${this.editor()}
            </div>`
          : this.editor()}
      </div>`;
  }
}
safeDefine("shabbat-tab-clocks", TabClocks);
