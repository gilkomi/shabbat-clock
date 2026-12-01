// The thin 24 hour strip of the light design (pure, so it is tested without a browser).
// The strip starts at a chosen minute of the day (the start of Shabbat) and runs for 24 hours,
// so "Friday evening, then Saturday" reads from one end to the other.

import { MINUTES_PER_DAY, parseHHMM } from "./dial-logic.ts";

export interface StripSegment {
  /** Start and width as a percentage of the whole strip. */
  start: number;
  width: number;
  color?: string;
}

export interface StripRange {
  from: string;
  to: string;
  color?: string;
}

const mod = (value: number): number => ((value % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

/** Where a minute of the day falls on the strip, 0 to 100. */
export function stripPosition(minute: number, origin: number): number {
  return (mod(minute - origin) / MINUTES_PER_DAY) * 100;
}

/** The first full hour at or before a minute: the strip then starts on a clean hour. */
export function stripOrigin(minute: number | null): number {
  return minute === null ? 0 : Math.floor(mod(minute) / 60) * 60;
}

/** The ranges as segments of the strip. A range that crosses the strip's end is cut in two. */
export function stripSegments(ranges: StripRange[], origin: number): StripSegment[] {
  const result: StripSegment[] = [];
  for (const range of ranges) {
    const from = parseHHMM(range.from);
    const to = parseHHMM(range.to);
    const length = from === 0 && to === MINUTES_PER_DAY ? MINUTES_PER_DAY : mod(to - from);
    if (length === 0) continue;
    const start = mod(from - origin);
    const first = Math.min(length, MINUTES_PER_DAY - start);
    const percent = (minutes: number): number => (minutes / MINUTES_PER_DAY) * 100;
    result.push({ start: percent(start), width: percent(first), color: range.color });
    if (length > first) result.push({ start: 0, width: percent(length - first), color: range.color });
  }
  return result;
}

/** The hours written under the strip: the start, then every six hours. */
export function stripTicks(origin: number): { at: number; label: string }[] {
  return [0, 6, 12, 18].map((hours) => ({
    at: (hours / 24) * 100,
    label: String(Math.floor(mod(origin + hours * 60) / 60)).padStart(2, "0"),
  }));
}
