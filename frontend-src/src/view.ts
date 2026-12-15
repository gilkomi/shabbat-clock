import { safeDefine } from "./define.ts";
import { friendlyName } from "./names.ts";
import { css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { DeviceView, State, ZoneView } from "./api.ts";
import { ShabbatBase } from "./base.ts";
import { minuteOfDay, parseHHMM, rangesToPins } from "./dial-logic.ts";
import { buildTimeline, dayParts, hourTicks, isMultiDay, percent, skyStops, stripSegments, type StripRange, type Timeline } from "./strip.ts";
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

const DRAWING_KEY = "shabbat_clock_next_drawing";

function loadDrawing(): "timeline" | "clock" {
  try {
    return localStorage.getItem(DRAWING_KEY) === "clock" ? "clock" : "timeline";
  } catch {
    return "timeline";
  }
}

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
      @media (min-width: 900px) {
        .layout {
          grid-template-columns: 1fr 300px;
        }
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
      details {
        margin-top: 6px;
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

      /* ---------------------------------------------------------- the light look */
      .l-page {
        max-width: 1100px;
        padding: 12px 16px 32px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .l-bar {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .l-bar h1 {
        font-size: 1.25em;
        font-weight: 600;
        margin: 0;
      }
      .l-grow {
        flex: 1;
      }
      .l-dry {
        font-size: 0.85em;
        padding: 6px 12px;
        border-radius: 10px;
        color: var(--primary-text-color);
        border-inline-start: 4px solid var(--warning-color, #f4b400);
        background: color-mix(in srgb, var(--warning-color, #f4b400) 14%, transparent);
      }
      .l-hero {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 4px 4px 8px;
      }
      .l-kicker {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--secondary-text-color);
        font-weight: 500;
      }
      .l-times {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 48px;
      }
      .l-time {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .l-time strong {
        font-size: 1.9em;
        font-weight: 300;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
      }
      .l-who {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 16px;
      }
      :host .l-hero .seg {
        background: var(--card-background-color, #fff);
      }
      .l-grid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        align-items: start;
      }
      .l-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 16px;
        border: 1px solid var(--sc-line);
        border-radius: var(--sc-radius);
        background: var(--card-background-color, #fff);
      }
      .l-card.dim .l-head,
      .l-card.dim .l-strip {
        opacity: 0.55;
      }
      .l-head {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .l-dot {
        flex: none;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--sc-line);
      }
      .l-dot.on {
        background: var(--sc-on);
        box-shadow: 0 0 0 4px color-mix(in srgb, var(--sc-on) 22%, transparent);
      }
      .l-title {
        flex: 1;
        min-width: 0;
      }
      .l-name {
        font-weight: 600;
        font-size: 1.05em;
        overflow-wrap: anywhere;
      }
      .l-sub {
        color: var(--secondary-text-color);
        font-size: 0.9em;
        overflow-wrap: anywhere;
      }
      .l-sw {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .l-swtext {
        font-size: 0.8em;
        color: var(--secondary-text-color);
      }
      :host button.l-icon {
        flex: none;
        width: 32px;
        height: 32px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        color: var(--secondary-text-color);
      }
      /* the switch: the knob sits at the start side when off and at the end side when on,
         in either reading direction */
      :host button.l-switch {
        flex: none;
        width: 46px;
        height: 28px;
        padding: 3px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        border: 0;
        border-radius: 999px;
        background: var(--sc-line);
        transition: background 0.15s;
      }
      :host button.l-switch[aria-checked="true"] {
        justify-content: flex-end;
        background: var(--sc-on);
      }
      :host button.l-switch:hover:not(:disabled) {
        background: var(--sc-line);
      }
      :host button.l-switch[aria-checked="true"]:hover:not(:disabled) {
        background: var(--sc-on);
        filter: brightness(1.06);
      }
      .l-knob {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
      }
      .l-strip {
        direction: inherit;
      }
      .l-track {
        position: relative;
        height: 10px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--sc-line) 55%, transparent);
        overflow: hidden;
      }
      .l-band {
        position: absolute;
        top: 0;
        bottom: 0;
        background: color-mix(in srgb, var(--secondary-text-color) 18%, transparent);
      }
      .l-seg {
        position: absolute;
        top: 2px;
        bottom: 2px;
        border-radius: 999px;
        background: var(--sc-lit);
        box-shadow: 0 0 8px color-mix(in srgb, var(--sc-lit) 65%, transparent);
      }
      .l-now {
        position: absolute;
        top: -3px;
        bottom: -3px;
        width: 2px;
        margin-inline-start: -1px;
        background: #fff;
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5);
      }

      /* the board: every clock is a row on the same scale, so they can be compared */
      .l-board {
        border: 1px solid var(--sc-line);
        border-radius: var(--sc-radius);
        background: var(--card-background-color, #fff);
        overflow: hidden;
      }
      .l-axis,
      .l-board .l-card {
        display: grid;
        grid-template-columns: minmax(230px, 320px) minmax(0, 1fr) 36px;
        column-gap: 20px;
      }
      .l-axis {
        padding: 12px 16px 6px;
      }
      .l-axis-scale {
        position: relative;
        height: 2.7em;
      }
      .l-edge {
        position: absolute;
        top: 0;
        font-size: 0.85em;
        font-weight: 600;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .l-axis .l-ticks {
        position: absolute;
        top: 1.5em;
        inset-inline: 0;
        margin: 0;
      }
      .l-board .slot {
        border-top: 1px solid var(--sc-line);
      }
      .l-board .l-card {
        align-items: center;
        gap: 6px 20px;
        padding: 12px 16px;
        border: 0;
        border-radius: 0;
        background: transparent;
      }
      .l-board .l-head {
        grid-column: 1;
      }
      .l-board .l-strip {
        grid-column: 2;
        grid-row: 1;
      }
      /* the chevron sits at the end of the row; the words are for the narrow layout */
      :host .l-board .l-toggle {
        grid-column: 3;
        grid-row: 1;
        width: 36px;
        height: 36px;
        padding: 0;
        margin: 0;
        justify-content: center;
      }
      .l-board .l-toggle-text {
        display: none;
      }
      .l-board .l-body {
        grid-column: 1 / -1;
      }
      .l-board .l-track {
        height: 18px;
      }
      .l-board .l-sep {
        background: rgba(255, 255, 255, 0.18);
      }
      .l-board .arrange {
        padding: 8px 16px 0;
      }
      @media (max-width: 720px) {
        .l-axis,
        .l-board .l-card {
          grid-template-columns: minmax(0, 1fr);
        }
        :host .l-board .l-toggle {
          grid-column: 1;
          grid-row: auto;
          width: auto;
          height: auto;
          padding: 2px 6px;
        }
        .l-board .l-toggle-text {
          display: inline;
        }
        .l-axis-pad {
          display: none;
        }
        .l-board .l-strip {
          grid-column: 1;
          grid-row: auto;
        }
      }
      .l-sep {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: var(--card-background-color, #fff);
      }
      .l-tools {
        display: flex;
        justify-content: flex-end;
      }
      .l-tools .tog {
        flex-direction: row;
        align-items: center;
        gap: 10px;
      }
      .l-days {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .l-clock shabbat-dial,
      .l-clock shabbat-window-ring {
        max-width: 260px;
        display: block;
        margin: 0 auto;
      }
      .l-ticks {
        position: relative;
        height: 1.1em;
        margin-top: 3px;
        font-size: 0.72em;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
      .l-ticks span {
        position: absolute;
        white-space: nowrap;
      }
      /* the names of the days are centred under their part of the strip */
      .l-ticks span.c {
        width: 0;
        display: flex;
        justify-content: center;
      }
      :host button.l-toggle {
        align-self: flex-start;
        border: 0;
        padding: 2px 6px;
        margin-inline-start: -6px;
        font-size: 0.88em;
        color: var(--secondary-text-color);
      }
      .l-body {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-top: 4px;
        border-top: 1px solid var(--sc-line);
      }
      .l-body shabbat-dial,
      .l-body shabbat-window-ring {
        max-width: 280px;
        align-self: center;
        width: 100%;
      }
      .l-body ul.schedule {
        flex: none;
      }
      .l-page .arrange {
        margin-bottom: 2px;
      }
    `,
  ];

  /** Administrators open a clock for editing with a double click (double tap) or the pencil. */
  private openEditor(kind: EditKind, id: string): void {
    if (this.can("admin")) navigate(editUrl(kind, id));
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
      const card = zone
        ? this.zoneCard(zone)
        : device
          ? this.deviceCard(device)
          : null;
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

  private started(): boolean {
    const cycle = this.snapshot?.cycle;
    return !!cycle && new Date(this.snapshot!.now).getTime() >= new Date(cycle.entry_at).getTime();
  }

  private skip(kind: "zone" | "device", itemId: string, skipped: boolean) {
    return this.run(() => this.api.call("skip", { kind, item_id: itemId, skipped }));
  }

  private lightNames(zone: ZoneView): string[] {
    return zone.lights.map((id) => this.hass.states[id]?.attributes?.friendly_name ?? id);
  }

  /** The 24 hour dial of a light zone (the classic card shows it always, the light one on request). */
  private zoneDial(zone: ZoneView) {
    const snap = this.snapshot!;
    const cycle = snap.cycle;
    const pins =
      zone.mode === "always_on"
        ? rangesToPins([{ from: "00:00", to: "24:00" }])
        : rangesToPins(zone.on_ranges);
    return html`<shabbat-dial
      .pins=${pins}
      .display=${snap.display}
      .nowMinute=${minuteOfDay(new Date(snap.now), this.zone)}
      .entryMinute=${cycle ? minuteOfDay(new Date(cycle.entry_at), this.zone) : null}
      .exitMinute=${cycle ? minuteOfDay(new Date(cycle.exit_at), this.zone) : null}
      .label=${zone.name}
      .subLabel=${this.lightsText(zone)}
      .locked=${this.zoneLock(zone)}
    ></shabbat-dial>`;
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
        .label=${friendlyName(this.hass?.states, device.name)}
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
      .label=${friendlyName(this.hass?.states, device.name)}
      .subLabel=${device.mode === "schedule" ? subLabel : ""}
      .locked=${locked}
    ></shabbat-window-ring>`;
  }

  // ================================================================ the cards
  @state() private expanded = new Set<string>();
  /** Every clock as a timeline over the whole block, or as the round 24 hour clock. */
  @state() private drawing: "timeline" | "clock" = loadDrawing();

  private toggleOpen(key: string): void {
    const next = new Set(this.expanded);
    if (!next.delete(key)) next.add(key);
    this.expanded = next;
  }

  /** What a clock is doing, in one short sentence (the first thing a person wants to know). */
  private sentence(items: ScheduleItem[], nowMinute: number, plainOn: boolean): string {
    if (items.length === 0) return t("light.never_on");
    const what = (item: ScheduleItem): string => item.text || t("field.on.true");
    const current = items.find((item) => item.current);
    if (current) {
      return plainOn
        ? t("light.on_until", { time: current.to })
        : t("light.now_until", { what: what(current), time: current.to });
    }
    const next = items.find((item) => parseHHMM(item.from) > nowMinute) ?? items[0];
    return plainOn
      ? t("light.off_until", { time: next.from })
      : t("light.next_at", { what: what(next), time: next.from });
  }

  private zoneSentence(zone: ZoneView, nowMinute: number): string {
    const locked = this.zoneLock(zone);
    if (locked) return locked;
    return this.sentence(this.zoneItems(zone, nowMinute), nowMinute, true);
  }

  private deviceSentence(device: DeviceView, nowMinute: number): string {
    const locked = this.deviceLock(device);
    if (locked) return locked;
    if (device.mode !== "schedule") return this.deviceNote(device);
    if (device.windows.length === 0) return t("view.no_windows");
    return this.sentence(this.deviceItems(device), nowMinute, false);
  }

  /** The block (Shabbat or holiday) the page is about: now, or the next one. */
  private block() {
    const snap = this.snapshot!;
    const entry = snap.cycle?.entry_at ?? snap.next_entry;
    const exit = snap.cycle?.exit_at ?? snap.next_exit;
    if (!entry || !exit) return null;
    const entryMs = new Date(entry).getTime();
    const lasts = (new Date(exit).getTime() - entryMs) / 60000;
    return { entryMs, lasts, line: buildTimeline(minuteOfDay(new Date(entry), this.zone), lasts) };
  }

  /** The weekday names under a block of several days. */
  private dayLabels(origin: number, line: Timeline) {
    const format = new Intl.DateTimeFormat(this.uiLanguage, { weekday: "short", timeZone: this.zone });
    return dayParts(line)
      .filter((part) => part.to - part.from >= 180) // a sliver of a day has no room for its name
      .map((part) => ({
        at: percent(line, (part.from + part.to) / 2),
        label: format.format(new Date(origin + ((part.from + part.to) / 2) * 60000)),
      }));
  }

  /** The sky of the block from Home Assistant's sun: day, night and the twilight between. "" when it is not known. */
  private sky(line: Timeline): string {
    const sun = this.hass.states["sun.sun"]?.attributes;
    if (!sun?.next_rising || !sun?.next_setting) return "";
    const rise = minuteOfDay(new Date(sun.next_rising), this.zone);
    const set = minuteOfDay(new Date(sun.next_setting), this.zone);
    const colour = { night: "var(--sc-night)", day: "var(--sc-day)" };
    const stops = skyStops(line, rise, set).map((s) => `${colour[s.tone]} ${s.at.toFixed(2)}%`);
    return `linear-gradient(${this.dir === "rtl" ? "to left" : "to right"}, ${stops.join(", ")})`;
  }

  /**
   * One shared scale for every row: when Shabbat starts and ends at the two edges, and under
   * them the hours (one night) or the names of the days (a holiday of several days).
   */
  private axis() {
    const block = this.block();
    if (!block) return nothing;
    const { line } = block;
    const origin = block.entryMs - line.entry * 60000;
    const hour = new Intl.DateTimeFormat(this.uiLanguage, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: this.zone });
    const multi = isMultiDay(line);
    const labels = multi ? this.dayLabels(origin, line) : hourTicks(line);
    return html`<div class="l-axis" aria-hidden="true">
      <div class="l-axis-pad"></div>
      <div class="l-axis-scale">
        <span class="l-edge" style="inset-inline-start:${percent(line, line.entry)}%">${t("view.candles")} ${hour.format(new Date(block.entryMs))}</span>
        <span class="l-edge end" style="inset-inline-end:${100 - percent(line, line.exit)}%">${t("view.havdalah")} ${hour.format(new Date(block.entryMs + block.lasts * 60000))}</span>
        <div class="l-ticks">
          ${labels.map((tick) => html`<span class=${multi ? "c" : ""} style="inset-inline-start:${tick.at}%">${tick.label}</span>`)}
        </div>
      </div>
    </div>`;
  }

  /**
   * The thin timeline of one clock: the "on" ranges, repeated on every day of the block, lit on
   * the sky; a line at each midnight and a marker for now. A holiday of two days is a longer strip.
   */
  private strip(ranges: StripRange[]) {
    const block = this.block();
    const line = block?.line ?? buildTimeline(null, null);
    const origin = block ? block.entryMs - line.entry * 60000 : 0;
    const nowRel = block ? (new Date(this.snapshot!.now).getTime() - origin) / 60000 : -1;
    const sky = block ? this.sky(line) : "";
    return html`<div class="l-strip" aria-hidden="true">
      <div class="l-track" style=${sky ? `background:${sky}` : ""}>
        ${block && !sky
          ? html`<span class="l-band" style="inset-inline-start:${percent(line, line.entry)}%;width:${percent(line, line.exit) - percent(line, line.entry)}%"></span>`
          : nothing}
        ${stripSegments(ranges, line).map(
          (seg) => html`<span class="l-seg" style="inset-inline-start:${seg.start}%;width:${seg.width}%${seg.color ? `;background:${seg.color}` : ""}"></span>`,
        )}
        ${block
          ? dayParts(line).slice(1).map((part) => html`<span class="l-sep" style="inset-inline-start:${percent(line, part.from)}%"></span>`)
          : nothing}
        ${block && nowRel >= line.entry && nowRel <= line.exit
          ? html`<span class="l-now" style="inset-inline-start:${percent(line, nowRel)}%"></span>`
          : nothing}
      </div>
    </div>`;
  }

  /** A real switch for "active this Shabbat". */
  private activeSwitch(skipped: boolean, disabled: boolean, onChange: (active: boolean) => void) {
    return html`<button type="button" role="switch" class="l-switch" aria-checked=${!skipped}
      aria-label=${t("view.active_this_shabbat")} title=${t("view.active_this_shabbat")}
      ?disabled=${disabled} @click=${() => onChange(skipped)}>
      <span class="l-knob"></span>
    </button>`;
  }

  private lightCard(options: {
    key: string;
    kind: EditKind;
    id: string;
    name: string;
    sentence: string;
    on: boolean;
    skipped: boolean;
    ranges: StripRange[];
    switchDisabled: boolean;
    onSwitch: (active: boolean) => void;
    /** The round clock of this card. */
    visual: unknown;
    /** The rest of the details. */
    body: unknown;
  }) {
    const open = this.expanded.has(options.key);
    const clock = this.drawing === "clock";
    return html`<div class="l-card ${options.skipped ? "dim" : ""} ${open ? "open" : ""}">
      <div class="l-head">
        <span class="l-dot ${options.on ? "on" : ""}" aria-hidden="true"></span>
        <div class="l-title">
          <div class="l-name">${options.name}</div>
          <div class="l-sub">${options.sentence}</div>
        </div>
        ${this.can("admin")
          ? html`<button class="l-icon" title=${t("view.edit")} aria-label=${t("view.edit")}
              @click=${() => this.openEditor(options.kind, options.id)}>✎</button>`
          : nothing}
        <span class="l-sw">
          <span class="l-swtext">${options.skipped ? t("toggle.skipped") : t("toggle.active")}</span>
          ${this.activeSwitch(options.skipped, options.switchDisabled, options.onSwitch)}
        </span>
      </div>
      ${clock ? html`<div class="l-clock">${options.visual}</div>` : this.strip(options.ranges)}
      <button class="l-toggle" aria-expanded=${open} title=${open ? t("ui.less") : t("ui.details")}
        aria-label=${open ? t("ui.less") : t("ui.details")} @click=${() => this.toggleOpen(options.key)}>
        <span class="l-toggle-text">${open ? t("ui.less") : t("ui.details")}</span>
        <span class="l-chev" aria-hidden="true">${open ? "▴" : "▾"}</span>
      </button>
      ${open ? html`<div class="l-body">${clock ? nothing : options.visual}${options.body}</div>` : nothing}
    </div>`;
  }

  private zoneCard(zone: ZoneView) {
    const snap = this.snapshot!;
    const nowMinute = minuteOfDay(new Date(snap.now), this.zone);
    const locked = this.zoneLock(zone);
    const ranges: StripRange[] =
      zone.mode === "always_on" ? [{ from: "00:00", to: "24:00" }] : zone.on_ranges;
    return this.lightCard({
      key: `zone:${zone.id}`,
      kind: "zone",
      id: zone.id,
      name: zone.name,
      sentence: this.zoneSentence(zone, nowMinute),
      on: zone.on_now && !locked,
      skipped: zone.skipped,
      ranges,
      switchDisabled: !this.can("member") || this.started(),
      onSwitch: (active) => this.skip("zone", zone.id, !active),
      visual: this.zoneDial(zone),
      body: html`${zone.skipped
          ? html`<div class="muted">${zone.skip_behavior_now === "off" ? t("view.skip_off") : t("view.skip_none")}</div>`
          : nothing}
        ${this.scheduleList(this.zoneItems(zone, nowMinute), zone.mode === "always_on" ? t("view.always_on") : "")}
        <div class="muted">${this.lightsText(zone)}: ${[...zone.rooms, ...this.lightNames(zone)].join(", ") || "-"}</div>`,
    });
  }

  private deviceCard(device: DeviceView) {
    const snap = this.snapshot!;
    const nowMinute = minuteOfDay(new Date(snap.now), this.zone);
    const plain = adapterOf(device.entity_id) === "onoff" && !device.cycle;
    const ranges: StripRange[] =
      device.mode === "always"
        ? [{ from: "00:00", to: "24:00", color: WINDOW_COLORS[0] }]
        : device.mode === "schedule"
          ? device.windows
              .map((w, index) => ({ w, index }))
              .filter(({ w }) => !plain || w.settings.on !== false)
              .map(({ w, index }) => ({
                from: w.from,
                to: w.to,
                color: plain ? undefined : WINDOW_COLORS[index % WINDOW_COLORS.length],
              }))
          : [];
    const state = device.entity_id ? this.hass.states[device.entity_id]?.state : undefined;
    return this.lightCard({
      key: `device:${device.id}`,
      kind: "device",
      id: device.id,
      name: friendlyName(this.hass?.states, device.name),
      sentence: this.deviceSentence(device, nowMinute),
      on: state === "on" || (!!device.window_now && state !== "off"),
      skipped: device.skipped,
      ranges,
      switchDisabled: !this.can("member") || this.started() || !device.enabled,
      onSwitch: (active) => this.skip("device", device.id, !active),
      visual: this.deviceClock(device),
      body: html`${device.cycle ? cycleStatus(device.cycle_status) : nothing}
        ${device.skipped
          ? html`<div class="muted">${device.skip_behavior_now === "off" ? t("view.skip_off_device") : t("view.skip_none")}</div>`
          : nothing}
        ${this.scheduleList(this.deviceItems(device), this.deviceNote(device))}
        ${state ? html`<div class="muted">${state}</div>` : nothing}`,
    });
  }

  /** The top of the page: Shabbat times big, the home / away answer, nothing else. */
  private hero() {
    const snap = this.snapshot!;
    const entry = snap.cycle?.entry_at ?? snap.next_entry;
    const exit = snap.cycle?.exit_at ?? snap.next_exit;
    const { holiday, parasha } = snap.calendar;
    const title = holiday ? holiday : parasha ? `${t("view.shabbat")} · ${parasha}` : t("view.shabbat");
    const started = !!entry && new Date(snap.now).getTime() >= new Date(entry).getTime();
    const slot = (label: string, iso: string, note: string, nightfall = false) => html`<div class="l-time">
      <span class="muted">${label}</span>
      <strong>${formatWhen(iso, this.zone, this.uiLanguage)}</strong>
      <span class="muted">${hebrewDate(iso, this.zone, this.uiLanguage, nightfall)}${note ? ` · ${note}` : ""}</span>
    </div>`;
    const decide = (plan: "home" | "away") => this.run(() => this.api.call("set_plan", { plan }));
    const plan = snap.status.plan;
    const phones = snap.phones
      .map((p) => `${p.name}: ${t(`presence.${p.presence ?? "unknown"}`)}`)
      .join(" · ");
    return html`<section class="l-hero" aria-label=${title}>
      <div class="l-kicker">🕯️ ${title} <span class="badge">${t(`phase.${snap.status.phase}`)}</span></div>
      ${entry && exit
        ? html`<div class="l-times">
            ${slot(t("view.candles"), entry, started ? "" : countdown(snap.now, entry, this.uiLanguage))}
            ${slot(t("view.havdalah"), exit, started ? countdown(snap.now, exit, this.uiLanguage) : "", true)}
          </div>`
        : nothing}
      ${this.manyDays()}
      ${this.kiosk
        ? nothing
        : html`<div class="l-who">
            ${this.can("member")
              ? html`<span class="seg" role="radiogroup" aria-label=${t("view.decision")}>
                  ${(["home", "away"] as const).map(
                    (value) => html`<button type="button" role="radio" aria-checked=${plan === value}
                      class=${plan === value ? "chosen" : ""} ?disabled=${this.started()}
                      @click=${() => decide(value)}>${t(`plan.${value}`)}</button>`,
                  )}
                </span>`
              : html`<span>${t("view.decision")}: <strong>${t(`plan.${plan}`)}</strong></span>`}
            ${phones ? html`<span class="muted">${phones}</span>` : nothing}
          </div>`}
    </section>`;
  }

  /** A holiday of two or three days in a row: say so, and that every day follows the same schedule. */
  private manyDays() {
    const block = this.block();
    if (!block || !isMultiDay(block.line)) return nothing;
    const days = Math.round(block.lasts / 1440);
    return html`<div class="l-days"><span class="badge">${t("light.days", { count: days })}</span>
      <span class="muted">${t("light.same_each_day")}</span></div>`;
  }

  /** Timeline or round clock, for all the cards at once. */
  private drawingSwitch() {
    return segToggle({
      label: t("view.mode"),
      value: this.drawing === "timeline",
      onChange: (timeline) => {
        this.drawing = timeline ? "timeline" : "clock";
        try {
          localStorage.setItem(DRAWING_KEY, this.drawing);
        } catch {
          /* private mode: the choice then lasts until the page is closed */
        }
      },
      trueText: t("view.mode.timeline"),
      falseText: t("view.mode.clock"),
    });
  }

  private bar() {
    const snap = this.snapshot!;
    return html`<header class="l-bar">
      ${this.renderMenuButton()}
      <h1>${t("view.title")}</h1>
      <span class="l-grow"></span>
      ${this.can("admin")
        ? html`<button class=${this.arranging ? "primary" : ""} @click=${() => (this.arranging = !this.arranging)}>
            ↕ ${this.arranging ? t("view.done_arranging") : t("view.arrange")}${!this.arranging && snap.hidden.length
              ? ` · ${t("view.hidden_count", { count: snap.hidden.length })}`
              : ""}
          </button>`
        : nothing}
      <details class="more">
        <summary aria-label=${t("ui.more")} title=${t("ui.more")}>⋯</summary>
        <div class="more-pop">${this.renderLanguagePicker()}</div>
      </details>
    </header>`;
  }

  private renderPage(snap: State) {
    return html`<div class="page l-page">
      ${this.error ? html`<div class="error">${this.error}</div>` : nothing}
      ${this.kiosk ? nothing : this.bar()}
      ${snap.status.dry_run ? html`<div class="l-dry">${t("view.dry_run")}</div>` : nothing}
      ${this.hero()}
      <div class="l-tools">${this.drawingSwitch()}</div>
      ${this.drawing === "timeline"
        ? html`<div class="l-board">${this.axis()}${this.clocks()}</div>`
        : html`<div class="l-grid">${this.clocks()}</div>`}
      ${snap.order.length === 0 ? html`<div class="card muted">${t("view.no_zones")}</div>` : nothing}
      ${this.kiosk ? nothing : this.checklist()}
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
    return this.renderPage(this.snapshot);
  }
}

safeDefine("shabbat-clock-view", ShabbatClockView);
