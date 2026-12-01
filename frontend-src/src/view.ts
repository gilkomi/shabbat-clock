import { safeDefine } from "./define.ts";
import { css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { DeviceView, ZoneView } from "./api.ts";
import { ShabbatBase } from "./base.ts";
import { formatTime, minuteOfDay, rangesToPins } from "./dial-logic.ts";
import { t } from "./i18n.ts";
import { cycleStatus } from "./cycle-editor.ts";
import { adapterOf, describeSettings } from "./device-fields.ts";
import { deviceSchedule, zoneSchedule, type ScheduleItem } from "./schedule.ts";
import { idOf, kindOf, moveKey, setHidden, visibleKeys } from "./order.ts";
import { countdown, formatWhen, hebrewDate } from "./when.ts";
import { segToggle } from "./toggle.ts";
import "./shabbat-dial.ts";
import "./window-ring.ts";
import { WINDOW_COLORS } from "./window-ring.ts";
import { editUrl, isInteractive, navigate, type EditKind } from "./edit-link.ts";

/**
 * The view page: every clock at once, no tabs and no selector. Read-only except for the
 * day-to-day actions that a member may do (home / away, "active this Shabbat", checklist).
 */
export class ShabbatClockView extends ShabbatBase {
  @property({ type: Boolean }) kiosk = false;
  /** Administrators can rearrange the clocks and hide some, right on the page. */
  @state() private arranging = false;

  static styles = [
    ShabbatBase.baseStyles,
    css`
      .page {
        padding: 12px;
        max-width: 1600px;
        margin: 0 auto;
      }
      .status {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 20px;
        align-items: center;
        margin-bottom: 12px;
      }
      .status h1 {
        font-size: 1.3em;
        margin: 0;
      }
      .layout {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
      }
      @media (min-width: 900px) {
        .layout {
          grid-template-columns: 1fr 300px;
        }
      }
      .grid {
        display: grid;
        gap: 12px;
        grid-template-columns: 1fr;
        align-content: start;
      }
      @media (min-width: 700px) {
        .grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (min-width: 1200px) {
        .grid {
          grid-template-columns: repeat(3, 1fr);
        }
      }
      @media (min-width: 1500px) {
        .grid {
          grid-template-columns: repeat(4, 1fr);
        }
      }
      .skipped {
        opacity: 0.6;
      }
      .zone h3 {
        margin: 4px 0;
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      details {
        margin-top: 6px;
      }
      .toggle {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 6px;
      }
      .side {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      li.done span {
        text-decoration: line-through;
        color: var(--secondary-text-color);
      }
      .devices {
        grid-column: 1 / -1;
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      }
      .times {
        margin-bottom: 12px;
      }
      .times-title {
        font-size: 1.15em;
        font-weight: 600;
        margin-bottom: 6px;
      }
      .times-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 32px;
      }
      .time {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .time strong {
        font-size: 1.25em;
      }
      .foot {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 16px;
        align-items: flex-start;
        justify-content: space-between;
        margin-top: 6px;
      }
      /* A table of three columns (dot, time range, what happens), the same in every language.
         The range never breaks across lines; only the description may wrap. It goes under the
         switch when there is no room beside it, so it is never squeezed into a narrow strip. */
      ul.schedule {
        list-style: none;
        margin: 0;
        padding: 0;
        flex: 1 1 215px;
        min-width: 0;
        font-size: 0.92em;
        display: grid;
        grid-template-columns: auto auto minmax(0, 1fr);
        column-gap: 8px;
        row-gap: 3px;
        align-items: start;
      }
      ul.schedule li {
        display: contents;
      }
      ul.schedule li.muted {
        display: block;
        grid-column: 1 / -1;
      }
      ul.schedule li.current > * {
        font-weight: 700;
      }
      ul.schedule .dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        margin-top: 0.45em;
        background: var(--error-color, #d93025);
      }
      ul.schedule .range {
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      ul.schedule .what {
        overflow-wrap: anywhere;
        text-align: start; /* next to the range, on the side the language reads from */
      }
      .slot {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .slot > .card {
        flex: 1;
      }
      .slot.dim {
        opacity: 0.5;
      }
      .arrange {
        display: flex;
        gap: 6px;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
      }
      button.edit {
        padding: 0 8px;
        margin-inline-start: auto;
      }
      .dry {
        background: var(--warning-color, #f4b400);
        color: #000;
        padding: 2px 10px;
        border-radius: 10px;
      }
    `,
  ];

  /** Administrators open a clock for editing with a double click (double tap) or the pencil. */
  private openEditor(kind: EditKind, id: string): void {
    if (this.can("admin")) navigate(editUrl(kind, id));
  }

  private onDouble(event: Event, kind: EditKind, id: string): void {
    if (!isInteractive(event.target)) this.openEditor(kind, id);
  }

  private editButton(kind: EditKind, id: string) {
    return this.can("admin")
      ? html`<button class="edit" title=${t("view.edit")} aria-label=${t("view.edit")}
          @click=${() => this.openEditor(kind, id)}>✎</button>`
      : nothing;
  }

  // ---------------------------------------------------------------- arranging the clocks
  private saveOrder(order: string[]) {
    return this.run(() => this.api.call("order/set", { order }));
  }

  private saveHidden(hidden: string[]) {
    return this.run(() => this.api.call("visibility/set", { hidden }));
  }

  /** The strip on top of a card while arranging: earlier, later, shown or hidden. */
  private arrangeBar(key: string) {
    const snap = this.snapshot!;
    const rtl = this.dir === "rtl";
    const shown = !snap.hidden.includes(key);
    return html`<div class="arrange">
      <button class="move" title=${t("view.move_earlier")} aria-label=${t("view.move_earlier")}
        ?disabled=${snap.order[0] === key}
        @click=${() => this.saveOrder(moveKey(snap.order, key, -1))}>${rtl ? "→" : "←"}</button>
      <button class="move" title=${t("view.move_later")} aria-label=${t("view.move_later")}
        ?disabled=${snap.order.at(-1) === key}
        @click=${() => this.saveOrder(moveKey(snap.order, key, 1))}>${rtl ? "←" : "→"}</button>
      ${segToggle({
        value: shown,
        onChange: (show) => this.saveHidden(setHidden(snap.hidden, key, !show)),
        trueText: t("order.shown"),
        falseText: t("order.hidden"),
      })}
    </div>`;
  }

  /** The clocks to draw, in the saved order. Hidden ones appear (dimmed) only while arranging. */
  private clocks() {
    const snap = this.snapshot!;
    const zones = new Map(snap.zones.map((z) => [`zone:${z.id}`, z]));
    const devices = new Map(snap.devices.map((d) => [`device:${d.id}`, d]));
    return visibleKeys(snap.order, snap.hidden, this.arranging).flatMap((key) => {
      const zone = zones.get(key);
      const device = devices.get(key);
      const card = zone ? this.zoneCard(zone) : device ? this.deviceCard(device) : null;
      if (!card) return [];
      const dim = snap.hidden.includes(key) ? "dim" : "";
      return [html`<div class="slot ${dim}" data-key=${key}>
        ${this.arranging ? this.arrangeBar(key) : nothing}${card}
      </div>`];
    });
  }

  // ---------------------------------------------------------------- the schedule beside the switch
  private zoneItems(zone: ZoneView, nowMinute: number): ScheduleItem[] {
    return zone.mode === "always_on" ? [] : zoneSchedule(zone.on_ranges, nowMinute);
  }

  /** "On" / "Off" for plain switches instead of the raw setting words. */
  private describe = (settings: Record<string, any>): string => {
    const keys = Object.keys(settings);
    if (keys.length === 1 && keys[0] === "on") {
      return t(settings.on ? "field.on.true" : "field.on.false");
    }
    if (keys.length === 1 && keys[0] === "activate") return t("field.activate.true");
    return describeSettings(settings);
  };

  private deviceItems(device: DeviceView): ScheduleItem[] {
    return device.mode === "schedule"
      ? deviceSchedule(device.windows, this.describe, device.window_now, WINDOW_COLORS)
      : [];
  }

  /** What to say when a device has no list of windows. */
  private deviceNote(device: DeviceView): string {
    if (device.mode === "always") return `${t("device.mode.always")}: ${this.describe(device.settings)}`;
    if (device.mode === "entry_only") return t("device.mode.entry_only");
    return device.windows.length === 0 ? t("view.no_windows") : "";
  }

  /** The time ranges of a clock, beside the "active this Shabbat" switch. */
  private scheduleList(items: ScheduleItem[], note: string) {
    if (items.length === 0 && !note) {
      return html`<ul class="schedule"><li class="muted">${t("settings.always_off")}</li></ul>`;
    }
    return html`<ul class="schedule" aria-label=${t("view.schedule")}>
      ${note ? html`<li class="muted">${note}</li>` : nothing}
      ${items.map(
        (item) => html`<li class=${item.current ? "current" : ""}>
          <span class="dot" style=${item.color ? `background:${item.color}` : ""}></span>
          <bdi class="range">${item.from}–${item.to}</bdi>
          <span class="what"><bdi>${item.text}</bdi></span>
        </li>`,
      )}
    </ul>`;
  }

  private lightsText(zone: ZoneView): string {
    return t("view.counts", { rooms: zone.rooms.length, lights: zone.lights.length });
  }

  private zoneLock(zone: ZoneView): string {
    const status = this.snapshot!.status;
    if (!zone.enabled) return t("view.disabled");
    if (zone.skipped) return t("view.skipped");
    if (status.plan === "away") return t("view.away_locked");
    if (zone.mode === "always_on") return t("view.always_on");
    return "";
  }

  private zoneBadge(zone: ZoneView): string {
    if (!zone.enabled) return t("view.disabled");
    if (zone.skipped) return t("view.skipped");
    return zone.mode === "always_on" ? t("view.always_on") : t("view.by_dial");
  }

  private started(): boolean {
    const cycle = this.snapshot?.cycle;
    return !!cycle && new Date(this.snapshot!.now).getTime() >= new Date(cycle.entry_at).getTime();
  }

  private skip(kind: "zone" | "device", itemId: string, skipped: boolean) {
    return this.run(() => this.api.call("skip", { kind, item_id: itemId, skipped }));
  }

  private zoneCard(zone: ZoneView) {
    const snap = this.snapshot!;
    const cycle = snap.cycle;
    const nowMinute = minuteOfDay(new Date(snap.now), this.zone);
    const locked = this.zoneLock(zone);
    const pins =
      zone.mode === "always_on"
        ? rangesToPins([{ from: "00:00", to: "24:00" }])
        : rangesToPins(zone.on_ranges);
    const lightNames = zone.lights.map(
      (id) => this.hass.states[id]?.attributes?.friendly_name ?? id,
    );
    return html`<div
      class="card zone ${zone.skipped ? "skipped" : ""}"
      title=${this.can("admin") ? t("view.edit_hint") : ""}
      @dblclick=${(e: Event) => this.onDouble(e, "zone", zone.id)}
    >
      <h3>
        ${zone.name}<span class="badge">${this.zoneBadge(zone)}</span>${this.editButton("zone", zone.id)}
        ${zone.on_now && !locked
          ? html`<span class="badge">💡 ${t("view.on_now")}</span>`
          : nothing}
      </h3>
      <shabbat-dial
        .pins=${pins}
        .display=${snap.display}
        .nowMinute=${nowMinute}
        .entryMinute=${cycle ? minuteOfDay(new Date(cycle.entry_at), this.zone) : null}
        .exitMinute=${cycle ? minuteOfDay(new Date(cycle.exit_at), this.zone) : null}
        .label=${zone.name}
        .subLabel=${this.lightsText(zone)}
        .locked=${locked}
      ></shabbat-dial>
      ${zone.skipped
        ? html`<div class="muted">
            ${zone.skip_behavior_now === "off" ? t("view.skip_off") : t("view.skip_none")}
          </div>`
        : nothing}
      <div class="foot">
        ${segToggle({
          label: t("view.active_this_shabbat"),
          value: !zone.skipped,
          onChange: (active) => this.skip("zone", zone.id, !active),
          trueText: t("toggle.active"),
          falseText: t("toggle.skipped"),
          disabled: !this.can("member") || this.started(),
        })}
        ${this.scheduleList(this.zoneItems(zone, nowMinute), zone.mode === "always_on" ? t("view.always_on") : "")}
      </div>
      <details>
        <summary>${this.lightsText(zone)}</summary>
        <div class="muted">${[...zone.rooms, ...lightNames].join(", ") || "-"}</div>
      </details>
    </div>`;
  }

  private deviceLock(device: DeviceView): string {
    if (!device.enabled) return t("view.disabled");
    if (device.skipped) return t("view.skipped");
    if (this.snapshot!.status.plan === "away" && device.away_action !== "none") {
      return t("view.away_locked");
    }
    if (device.mode === "always") return t("device.mode.always");
    if (device.mode === "entry_only") return t("device.mode.entry_only");
    return "";
  }

  /** A clock for any device: pins for plain on / off, coloured arcs for several settings. */
  private deviceClock(device: DeviceView) {
    const snap = this.snapshot!;
    const cycle = snap.cycle;
    const common = {
      display: snap.display,
      nowMinute: minuteOfDay(new Date(snap.now), this.zone),
      entryMinute: cycle ? minuteOfDay(new Date(cycle.entry_at), this.zone) : null,
      exitMinute: cycle ? minuteOfDay(new Date(cycle.exit_at), this.zone) : null,
    };
    const locked = this.deviceLock(device);
    const subLabel = t("view.windows_count", { count: device.windows.length });
    if (adapterOf(device.entity_id) === "onoff" && device.mode === "schedule" && !device.cycle) {
      const onWindows = device.windows
        .filter((w) => w.settings.on !== false)
        .map((w) => ({ from: w.from, to: w.to }));
      return html`<shabbat-dial
        .pins=${rangesToPins(onWindows)}
        .display=${common.display}
        .nowMinute=${common.nowMinute}
        .entryMinute=${common.entryMinute}
        .exitMinute=${common.exitMinute}
        .label=${device.name}
        .subLabel=${subLabel}
        .locked=${locked}
      ></shabbat-dial>`;
    }
    const windows =
      device.mode === "always"
        ? [{ id: "always", from: "00:00", to: "24:00", settings: device.settings }]
        : device.mode === "schedule"
          ? device.windows
          : [];
    return html`<shabbat-window-ring
      .windows=${windows}
      .display=${common.display}
      .nowMinute=${common.nowMinute}
      .entryMinute=${common.entryMinute}
      .exitMinute=${common.exitMinute}
      .activeWindow=${device.window_now}
      .label=${device.name}
      .subLabel=${device.mode === "schedule" ? subLabel : ""}
      .locked=${locked}
    ></shabbat-window-ring>`;
  }

  private deviceCard(device: DeviceView) {
    const state = device.entity_id ? this.hass.states[device.entity_id]?.state : undefined;
    return html`<div
      class="card zone ${device.skipped ? "skipped" : ""}"
      title=${this.can("admin") ? t("view.edit_hint") : ""}
      @dblclick=${(e: Event) => this.onDouble(e, "device", device.id)}
    >
      <h3>
        ${device.name}
        <span class="badge">${device.skipped ? t("view.skipped") : (state ?? "-")}</span>
        ${this.editButton("device", device.id)}
      </h3>
      ${this.deviceClock(device)}
      ${device.cycle ? cycleStatus(device.cycle_status) : nothing}
      ${device.skipped
        ? html`<div class="muted">
            ${device.skip_behavior_now === "off" ? t("view.skip_off_device") : t("view.skip_none")}
          </div>`
        : nothing}
      <div class="foot">
        ${segToggle({
          label: t("view.active_this_shabbat"),
          value: !device.skipped,
          onChange: (active) => this.skip("device", device.id, !active),
          trueText: t("toggle.active"),
          falseText: t("toggle.skipped"),
          disabled: !this.can("member") || this.started() || !device.enabled,
        })}
        ${this.scheduleList(this.deviceItems(device), this.deviceNote(device))}
      </div>
    </div>`;
  }

  private statusBar() {
    const snap = this.snapshot!;
    const decide = (plan: "home" | "away") =>
      this.run(() => this.api.call("set_plan", { plan }));
    return html`<div class="status">
      ${this.renderMenuButton()}
      <h1>🕯️ ${t("view.title")}</h1>
      <span class="badge">${t(`phase.${snap.status.phase}`)}</span>
      <span>${t("view.decision")}: <strong>${t(`plan.${snap.status.plan}`)}</strong></span>
      <span class="muted">
        ${snap.phones
          .map((p) => `${p.name}: ${t(`presence.${p.presence ?? "unknown"}`)}`)
          .join(" · ")}
      </span>
      ${snap.status.dry_run ? html`<span class="dry">${t("view.dry_run")}</span>` : nothing}
      ${this.can("admin")
        ? html`<button class=${this.arranging ? "primary" : ""} @click=${() => (this.arranging = !this.arranging)}>
            ↕ ${this.arranging ? t("view.done_arranging") : t("view.arrange")}
            ${!this.arranging && snap.hidden.length ? `(${t("view.hidden_count", { count: snap.hidden.length })})` : ""}
          </button>`
        : nothing}
      ${this.renderLanguagePicker()}
      ${this.can("member")
        ? html`<span>
            <button ?disabled=${this.started()} @click=${() => decide("home")}>
              ${t("plan.home")}
            </button>
            <button ?disabled=${this.started()} @click=${() => decide("away")}>
              ${t("plan.away")}
            </button>
          </span>`
        : nothing}
    </div>`;
  }

  /**
   * When Shabbat or the holiday starts and ends, and how long to go. Shown even in kiosk mode,
   * because on a wall tablet this is what people look for first.
   */
  private timesCard() {
    const snap = this.snapshot!;
    const entry = snap.cycle?.entry_at ?? snap.next_entry;
    const exit = snap.cycle?.exit_at ?? snap.next_exit;
    if (!entry || !exit) return nothing;
    const { holiday, parasha } = snap.calendar;
    const title = holiday
      ? holiday
      : parasha
        ? `${t("view.shabbat")} · ${parasha}`
        : t("view.shabbat");
    const started = new Date(snap.now).getTime() >= new Date(entry).getTime();
    const slot = (label: string, iso: string, note: string, nightfall = false) => html`<div class="time">
      <span class="muted">${label}</span>
      <strong>${formatWhen(iso, this.zone, this.uiLanguage)}</strong>
      <span>${hebrewDate(iso, this.zone, this.uiLanguage, nightfall)}</span>
      ${note ? html`<span class="muted">${note}</span>` : nothing}
    </div>`;
    return html`<div class="card times" aria-label=${title}>
      <div class="times-title">🕯️ ${title}</div>
      <div class="times-row">
        ${slot(t("view.candles"), entry, started ? "" : countdown(snap.now, entry, this.uiLanguage))}
        ${slot(t("view.havdalah"), exit, started ? countdown(snap.now, exit, this.uiLanguage) : "", true)}
      </div>
    </div>`;
  }

  private addItem(event: Event) {
    event.preventDefault();
    const input = (event.currentTarget as HTMLFormElement).querySelector<HTMLInputElement>(
      "input[name=item]",
    );
    if (!input) return;
    if (!input.value.trim()) return;
    void this.run(() => this.api.call("todo/add", { summary: input.value })).then((ok) => {
      if (ok) input.value = "";
    });
  }

  private checklist() {
    const snap = this.snapshot!;
    return html`<div class="card">
      <strong>${t("view.checklist")}</strong>
      <ul>
        ${snap.checklist.map(
          (item) => html`<li class=${item.done ? "done" : ""}>
            <label>
              <input
                type="checkbox"
                .checked=${item.done}
                ?disabled=${!this.can("member")}
                @change=${(e: Event) =>
                  this.run(() =>
                    this.api.call("todo/update", {
                      uid: item.uid,
                      done: (e.target as HTMLInputElement).checked,
                    }),
                  )}
              />
              <span>${item.summary}</span>
            </label>
          </li>`,
        )}
      </ul>
      ${this.can("member")
        ? html`<form @submit=${(e: Event) => this.addItem(e)}>
            <input name="item" placeholder=${t("view.add_item")} />
          </form>`
        : nothing}
    </div>`;
  }

  protected render() {
    if (!this.ready) return nothing;
    if (!this.snapshot) {
      return this.error ? html`<div class="error">${this.error}</div>` : nothing;
    }
    if (this.snapshot.role === "none") return html`<div class="page">${this.noAccess()}</div>`;
    const snap = this.snapshot;
    return html`<div class="page">
      ${this.error ? html`<div class="error">${this.error}</div>` : nothing}
      ${this.kiosk ? nothing : this.statusBar()} ${this.timesCard()}
      <div class="layout">
        <div class="grid">
          ${this.clocks()}
          ${snap.order.length === 0
            ? html`<div class="card muted">${t("view.no_zones")}</div>`
            : nothing}
        </div>
        ${this.kiosk ? nothing : html`<div class="side">${this.checklist()}</div>`}
      </div>
    </div>`;
  }
}

safeDefine("shabbat-clock-view", ShabbatClockView);
