import { safeDefine } from "./define.ts";
import { LitElement, css, html, svg, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import {
  DEFAULT_DISPLAY,
  PRESETS,
  SLOTS,
  SLOT_MINUTES,
  angleSlot,
  coarse,
  arcPath,
  formatHHMM,
  minuteAngle,
  onCount,
  pinsToRanges,
  pointAngle,
  slotAngle,
  slotsBetween,
  type DialDisplay,
} from "./dial-logic.ts";
import { t } from "./i18n.ts";

/**
 * The Shabbat dial: a 24 hour ring of 96 quarter-hour pins. A pressed pin (red, pushed in)
 * means "on"; a released pin (pale, standing out) means "off". The shape differs as well as
 * the colour, so the state is readable without colour.
 *
 * In `editable` mode a press and drag paints pins, also over a fast drag and with touch.
 */
export class ShabbatDial extends LitElement {
  @property({ attribute: false }) pins: boolean[] = new Array(SLOTS).fill(false);
  @property({ type: Boolean, reflect: true }) editable = false;
  @property({ attribute: false }) display: DialDisplay = DEFAULT_DISPLAY;
  /** Minutes of the day (in the Home Assistant time zone). */
  @property({ type: Number }) nowMinute: number | null = null;
  @property({ type: Number }) entryMinute: number | null = null;
  @property({ type: Number }) exitMinute: number | null = null;
  @property() label = "";
  @property() subLabel = "";
  /** When set the dial is greyed out and this text explains why ("on all Shabbat"...). */
  @property() locked = "";

  @state() private focused = 0;
  private painting: boolean | null = null;
  private lastSlot = -1;

  static styles = css`
    :host {
      display: block;
    }
    svg {
      width: 100%;
      height: auto;
      touch-action: pan-y; /* a read-only dial must never block scrolling the page */
      user-select: none;
      direction: ltr; /* the dial never flips with the language */
    }
    :host([editable]) svg {
      touch-action: none; /* painting pins with a finger */
    }
    .pin-on {
      fill: var(--error-color, #d93025);
    }
    .pin-off {
      fill: var(--card-background-color, #fff);
      stroke: var(--secondary-text-color, #888);
      stroke-width: 0.8;
    }
    .locked .pin-on {
      fill: var(--disabled-text-color, #999);
    }
    .tick {
      fill: var(--secondary-text-color, #666);
      font-size: 7px;
      text-anchor: middle;
      dominant-baseline: middle;
    }
    .name {
      fill: var(--primary-text-color, #222);
      font-size: 11px;
      text-anchor: middle;
    }
    .name.small {
      font-size: 8px;
    }
    .sub {
      fill: var(--secondary-text-color, #666);
      font-size: 7px;
      text-anchor: middle;
    }
    .lock {
      fill: var(--secondary-text-color, #666);
      font-size: 7px;
      text-anchor: middle;
    }
    .evening {
      stroke: #7e57c2;
    }
    .day {
      stroke: #d4a017;
    }
    .arc {
      fill: none;
      stroke-width: 3;
      stroke-linecap: round;
    }
    .hand {
      stroke: var(--primary-color, #03a9f4);
      stroke-width: 1.6;
      stroke-linecap: round;
    }
    .hand-dot {
      fill: var(--primary-color, #03a9f4);
    }
    .focus-ring {
      fill: none;
      stroke: var(--primary-color, #03a9f4);
      stroke-width: 1.4;
    }
    svg:focus {
      outline: none;
    }
    svg:focus-visible .focus-ring {
      display: inline;
    }
    .focus-ring {
      display: none;
    }
    .locked {
      opacity: 0.75;
    }
  `;

  private angleToSlot(event: PointerEvent): number {
    const svgElement = this.renderRoot.querySelector("svg") as SVGSVGElement;
    const box = svgElement.getBoundingClientRect();
    const dx = event.clientX - (box.left + box.width / 2);
    const dy = event.clientY - (box.top + box.height / 2);
    return angleSlot(pointAngle(dx, dy), this.display);
  }

  private set(slots: number[], value: boolean): void {
    const next = [...this.pins];
    for (const slot of this.display.grid_minutes === 30 ? coarse(slots) : slots) {
      next[slot] = value;
    }
    this.emit(next);
  }

  private emit(next: boolean[]): void {
    this.pins = next;
    this.dispatchEvent(
      new CustomEvent("pins-changed", { detail: { pins: next, ranges: pinsToRanges(next) } }),
    );
  }

  private onDown(event: PointerEvent): void {
    if (!this.editable || this.locked) return;
    const slot = this.angleToSlot(event);
    this.painting = !this.pins[slot];
    this.lastSlot = slot;
    this.focused = slot;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.set([slot], this.painting);
  }

  private onMove(event: PointerEvent): void {
    if (this.painting === null) return;
    const slot = this.angleToSlot(event);
    if (slot === this.lastSlot) return;
    this.set(slotsBetween(this.lastSlot, slot), this.painting);
    this.lastSlot = slot;
    this.focused = slot;
  }

  private onUp(): void {
    this.painting = null;
  }

  private onKey(event: KeyboardEvent): void {
    if (!this.editable || this.locked) return;
    const step = this.display.direction === "cw" ? 1 : -1;
    const moves: Record<string, number> = {
      ArrowRight: step,
      ArrowDown: step,
      ArrowLeft: -step,
      ArrowUp: -step,
    };
    if (event.key in moves) {
      this.focused = (this.focused + moves[event.key] + SLOTS) % SLOTS;
      event.preventDefault();
    } else if (event.key === " " || event.key === "Enter") {
      this.set([this.focused], !this.pins[this.focused]);
      event.preventDefault();
    }
  }

  private pin(slot: number) {
    const on = this.pins[slot];
    const angle = slotAngle(slot, this.display);
    const radius = on ? 66 : 73; // pressed pins sit further in, released ones stand out
    const label = `${formatHHMM(slot * SLOT_MINUTES)} ${on ? t("dial.on") : t("dial.off")}`;
    return svg`<rect
      class=${on ? "pin-on" : "pin-off"}
      x="97.6" y=${100 - radius - 6} width="4.8" height="12" rx="1.6"
      transform="rotate(${angle} 100 100)"
      aria-label=${label}><title>${label}</title></rect>`;
  }

  private ticks() {
    const items = [];
    for (let hour = 0; hour < 24; hour += 3) {
      const angle = (minuteAngle(hour * 60, this.display) * Math.PI) / 180;
      const x = 100 + 52 * Math.sin(angle);
      const y = 100 - 52 * Math.cos(angle);
      items.push(svg`<text class="tick" x=${x} y=${y}>${String(hour).padStart(2, "0")}</text>`);
    }
    return items;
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
    // a marker across the pin ring (not from the centre, so it never covers the name)
    return svg`<g transform="rotate(${angle} 100 100)">
      <line class="hand" x1="100" y1="12" x2="100" y2="40"></line>
      <circle class="hand-dot" cx="100" cy="12" r="2.6"></circle>
      <title>${formatHHMM(this.nowMinute)}</title></g>`;
  }

  protected render() {
    const shortName = this.label.length > 11 ? `${this.label.slice(0, 10)}…` : this.label;
    const focusAngle = slotAngle(this.focused, this.display);
    return html`<svg
      viewBox="0 0 200 200"
      role=${this.editable ? "application" : "img"}
      tabindex=${this.editable && !this.locked ? 0 : -1}
      aria-label=${`${this.label} ${t("dial.summary", { count: onCount(this.pins) / (60 / SLOT_MINUTES) })}`}
      class=${this.locked ? "locked" : ""}
      @pointerdown=${this.onDown}
      @pointermove=${this.onMove}
      @pointerup=${this.onUp}
      @pointercancel=${this.onUp}
      @keydown=${this.onKey}
    >
      ${this.shabbatArcs()} ${Array.from({ length: SLOTS }, (_, slot) => this.pin(slot))}
      ${this.ticks()}
      ${this.editable && !this.locked
        ? svg`<rect class="focus-ring" x="95.8" y=${100 - 73 - 8} width="8.4" height="16" rx="2"
            transform="rotate(${focusAngle} 100 100)"></rect>`
        : nothing}
      ${this.hand()}
      <text class="name ${this.label.length > 11 ? "small" : ""}" x="100" y="94">
        <title>${this.label}</title>${shortName}
      </text>
      <text class="sub" x="100" y="106">${this.subLabel}</text>
      ${this.locked ? svg`<text class="lock" x="100" y="118">🔒 ${this.locked}</text>` : nothing}
    </svg>`;
  }
}

/** Buttons for the quick settings of the editor. */
export function applyPreset(name: keyof typeof PRESETS, pins: boolean[]): boolean[] {
  return PRESETS[name](pins);
}

safeDefine("shabbatx-dial", ShabbatDial);
