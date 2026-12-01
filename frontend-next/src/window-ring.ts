import { LitElement, css, html, nothing, svg } from "lit";
import { property } from "lit/decorators.js";
import { describeSettings } from "./device-fields.ts";
import { safeDefine } from "./define.ts";
import {
  DEFAULT_DISPLAY,
  MINUTES_PER_DAY,
  arcPath,
  formatHHMM,
  minuteAngle,
  parseHHMM,
  type DialDisplay,
} from "./dial-logic.ts";
import { t } from "./i18n.ts";

export interface RingWindow {
  id: string;
  from: string;
  to: string;
  settings: Record<string, any>;
}

export const WINDOW_COLORS = [
  "#42a5f5",
  "#ef5350",
  "#66bb6a",
  "#ffa726",
  "#ab47bc",
  "#26c6da",
  "#8d6e63",
  "#ec407a",
];

/** Start and end minute of a window; a whole-day window is drawn as a full circle. */
export function windowSpan(window: RingWindow): { start: number; end: number; full: boolean } {
  const start = parseHHMM(window.from);
  const end = parseHHMM(window.to);
  return { start, end, full: start === 0 && end === MINUTES_PER_DAY };
}

/** The point on the ring (radius `r`) at a minute of the day. */
export function ringPoint(
  minute: number,
  r: number,
  display: DialDisplay,
  centre = 100,
): { x: number; y: number } {
  const a = (minuteAngle(minute, display) * Math.PI) / 180;
  return { x: centre + r * Math.sin(a), y: centre - r * Math.cos(a) };
}

/**
 * A clock for a device with several settings: one coloured arc per time window, each
 * labelled with its settings, so a glance shows "cool 24° from 20:00 to 23:00". The arcs
 * differ in line style as well as colour. Read-only; editing is in the settings page.
 */
export class ShabbatWindowRing extends LitElement {
  @property({ attribute: false }) windows: RingWindow[] = [];
  @property({ attribute: false }) display: DialDisplay = DEFAULT_DISPLAY;
  @property({ type: Number }) nowMinute: number | null = null;
  @property({ type: Number }) entryMinute: number | null = null;
  @property({ type: Number }) exitMinute: number | null = null;
  @property() label = "";
  @property() subLabel = "";
  @property() activeWindow: string | null = null;
  @property() locked = "";

  static styles = css`
    :host {
      display: block;
    }
    svg {
      width: 100%;
      height: auto;
      direction: ltr;
      touch-action: pan-y;
      user-select: none;
    }
    .track {
      fill: none;
      stroke: var(--divider-color, #ddd);
      stroke-width: 16;
    }
    .win {
      fill: none;
      stroke-width: 16;
    }
    .win.active {
      stroke-width: 20;
    }
    .locked {
      opacity: 0.55;
    }
    .tick {
      fill: var(--secondary-text-color, #666);
      font-size: 7px;
      text-anchor: middle;
      dominant-baseline: middle;
    }
    .win-label {
      fill: #fff;
      font-size: 6.4px;
      font-weight: 600;
      text-anchor: middle;
      dominant-baseline: middle;
      paint-order: stroke;
      stroke: rgba(0, 0, 0, 0.45);
      stroke-width: 1.2px;
    }
    .name {
      fill: var(--primary-text-color, #222);
      font-size: 10px;
      text-anchor: middle;
    }
    .name.small {
      font-size: 7.5px;
    }
    .sub {
      fill: var(--secondary-text-color, #666);
      font-size: 6.5px;
      text-anchor: middle;
    }
    .arc {
      fill: none;
      stroke-width: 3;
      stroke-linecap: round;
    }
    .evening {
      stroke: #7e57c2;
    }
    .day {
      stroke: #d4a017;
    }
    .hand {
      stroke: var(--primary-color, #03a9f4);
      stroke-width: 1.8;
      stroke-linecap: round;
    }
    .hand-dot {
      fill: var(--primary-color, #03a9f4);
    }
  `;

  private ticks() {
    const items = [];
    for (let hour = 0; hour < 24; hour += 3) {
      const p = ringPoint(hour * 60, 62, this.display);
      items.push(svg`<text class="tick" x=${p.x} y=${p.y}>${String(hour).padStart(2, "0")}</text>`);
    }
    return items;
  }

  private windowArc(window: RingWindow, index: number) {
    let span;
    try {
      span = windowSpan(window);
    } catch {
      return nothing;
    }
    const color = WINDOW_COLORS[index % WINDOW_COLORS.length];
    const dash = index % 2 ? "7 2" : "none";
    const active = window.id === this.activeWindow ? "active" : "";
    const title = `${window.from}–${window.to} ${describeSettings(window.settings)}`;
    const length = (span.end - span.start + MINUTES_PER_DAY) % MINUTES_PER_DAY || MINUTES_PER_DAY;
    const middle = (span.start + length / 2) % MINUTES_PER_DAY;
    const labelPoint = ringPoint(middle, 78, this.display);
    const text = describeSettings(window.settings);
    const path = span.full
      ? svg`<circle class="win ${active}" cx="100" cy="100" r="78" stroke=${color}
          stroke-dasharray=${dash}><title>${title}</title></circle>`
      : svg`<path class="win ${active}" d=${arcPath(span.start, span.end, 78, this.display)}
          stroke=${color} stroke-dasharray=${dash}><title>${title}</title></path>`;
    // a label only where the arc is long enough to carry it (at least 2 hours)
    const label =
      length >= 120 && text
        ? svg`<text class="win-label" x=${labelPoint.x} y=${labelPoint.y}>${text}</text>`
        : nothing;
    return svg`${path}${label}`;
  }

  private shabbatArcs() {
    if (this.entryMinute === null || this.exitMinute === null) return nothing;
    return svg`
      <path class="arc evening" d=${arcPath(this.entryMinute, 1440, 94, this.display)}>
        <title>${t("dial.evening")}</title></path>
      <path class="arc day" d=${arcPath(0, this.exitMinute, 94, this.display)}>
        <title>${t("dial.day")}</title></path>`;
  }

  private hand() {
    if (this.nowMinute === null) return nothing;
    const angle = minuteAngle(this.nowMinute, this.display);
    return svg`<g transform="rotate(${angle} 100 100)">
      <line class="hand" x1="100" y1="10" x2="100" y2="44"></line>
      <circle class="hand-dot" cx="100" cy="10" r="2.6"></circle>
      <title>${formatHHMM(this.nowMinute)}</title></g>`;
  }

  protected render() {
    const shortName = this.label.length > 14 ? `${this.label.slice(0, 13)}…` : this.label;
    return html`<svg
      viewBox="0 0 200 200"
      role="img"
      aria-label=${`${this.label}: ${this.windows
        .map((w) => `${w.from}–${w.to} ${describeSettings(w.settings)}`)
        .join(", ")}`}
      class=${this.locked ? "locked" : ""}
    >
      ${this.shabbatArcs()}
      <circle class="track" cx="100" cy="100" r="78"></circle>
      ${this.windows.map((window, index) => this.windowArc(window, index))} ${this.ticks()}
      ${this.hand()}
      <text class="name ${this.label.length > 14 ? "small" : ""}" x="100" y="97">
        <title>${this.label}</title>${shortName}
      </text>
      <text class="sub" x="100" y="108">${this.subLabel}</text>
      ${this.locked ? svg`<text class="sub" x="100" y="119">🔒 ${this.locked}</text>` : nothing}
    </svg>`;
  }
}

safeDefine("shabbatx-window-ring", ShabbatWindowRing);
