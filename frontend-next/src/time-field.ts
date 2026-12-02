// A time of day that is always shown on a 24 hour clock.
//
// The native time input follows the browser's locale and shows "05:00 PM" in a Hebrew page on
// many phones. Two selects (hour, minute) read the same everywhere and are easy to hit with a thumb.

import { html } from "lit";

export interface TimeParts {
  hour: number;
  minute: number;
}

/** "17:30" to its parts; anything else is midnight. "24:00" is midnight too. */
export function splitTime(value: string): TimeParts {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return { hour: 0, minute: 0 };
  const hour = Number(match[1]) % 24;
  const minute = Math.min(59, Number(match[2]));
  return { hour, minute };
}

export function joinTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** The minutes offered: every five minutes, plus the current value when it is not one of them. */
export function minuteChoices(current: number, step = 5): number[] {
  const all = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
  return all.includes(current) ? all : [...all, current].sort((a, b) => a - b);
}

export function timeField(value: string, label: string, onChange: (value: string) => void) {
  const { hour, minute } = splitTime(value);
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const pick = (h: number, m: number) => onChange(joinTime(h, m));
  const two = (n: number) => String(n).padStart(2, "0");
  // dir=ltr keeps hour before minute in a right-to-left page
  return html`<span class="time" dir="ltr" role="group" aria-label=${label}>
    <select aria-label=${`${label} (h)`} @change=${(e: Event) => pick(Number((e.target as HTMLSelectElement).value), minute)}>
      ${hours.map((h) => html`<option value=${h} ?selected=${h === hour}>${two(h)}</option>`)}
    </select>
    <span aria-hidden="true">:</span>
    <select aria-label=${`${label} (min)`} @change=${(e: Event) => pick(hour, Number((e.target as HTMLSelectElement).value))}>
      ${minuteChoices(minute).map((m) => html`<option value=${m} ?selected=${m === minute}>${two(m)}</option>`)}
    </select>
  </span>`;
}
