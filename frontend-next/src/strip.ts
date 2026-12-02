// The timeline of the new look (pure, so it is tested without a browser).
//
// A clock is a pattern of one day (a minute of the day is on or off) and the integration applies
// the same pattern on every day of the block. A plain Shabbat has one night and one day; a
// holiday can have two or three days in a row. The timeline therefore spans the whole block,
// from the full hour before candle lighting to the full hour after the exit, and repeats the
// daily pattern on each day of it.

import { MINUTES_PER_DAY, parseHHMM } from "./dial-logic.ts";

export interface Timeline {
  /** Local minute of the day at the left (start) edge of the strip: a full hour. */
  origin: number;
  /** Minutes from the edge to the candle lighting (0 to 59) and to the exit. */
  entry: number;
  exit: number;
  /** The whole strip in minutes: whole hours, never less than a day. */
  total: number;
}

export interface StripRange {
  from: string;
  to: string;
  color?: string;
}

export interface StripSegment {
  /** Start and width as a percentage of the whole strip. */
  start: number;
  width: number;
  color?: string;
}

const mod = (value: number): number => ((value % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

/** The strip for a block that starts at a local minute of the day and lasts `duration` minutes. */
export function buildTimeline(entryMinuteOfDay: number | null, duration: number | null): Timeline {
  const minute = entryMinuteOfDay === null ? 0 : mod(entryMinuteOfDay);
  const origin = Math.floor(minute / 60) * 60;
  const entry = minute - origin;
  const lasts = duration === null || duration <= 0 ? MINUTES_PER_DAY - entry : duration;
  const exit = entry + lasts;
  return { origin, entry, exit, total: Math.max(MINUTES_PER_DAY, Math.ceil(exit / 60) * 60) };
}

/** Whole days the block touches (a holiday of two days is a block of three halves, so count calendar days). */
export function dayParts(line: Timeline): { from: number; to: number }[] {
  const cuts = [0];
  for (let at = MINUTES_PER_DAY - line.origin; at < line.total; at += MINUTES_PER_DAY) cuts.push(at);
  cuts.push(line.total);
  return cuts.slice(0, -1).map((from, i) => ({ from, to: cuts[i + 1] }));
}

/** A point of the strip (minutes from its start edge) as 0 to 100. */
export function percent(line: Timeline, minutes: number): number {
  return Math.min(100, Math.max(0, (minutes / line.total) * 100));
}

/** The on ranges of the daily pattern, repeated on every day of the block and cut to the block. */
export function stripSegments(ranges: StripRange[], line: Timeline): StripSegment[] {
  const found: { s: number; e: number; color?: string }[] = [];
  for (const range of ranges) {
    const from = parseHHMM(range.from);
    const to = parseHHMM(range.to);
    const length = from === 0 && to === MINUTES_PER_DAY ? MINUTES_PER_DAY : mod(to - from);
    if (length === 0) continue;
    for (let day = -1; day <= Math.ceil(line.total / MINUTES_PER_DAY) + 1; day++) {
      const start = from - line.origin + MINUTES_PER_DAY * day;
      const s = Math.max(start, line.entry);
      const e = Math.min(start + length, line.exit);
      if (e > s) found.push({ s, e, color: range.color });
    }
  }
  found.sort((a, b) => a.s - b.s);
  // ranges that touch (a whole-day range on consecutive days) are one bar, not a row of slivers
  const merged: typeof found = [];
  for (const piece of found) {
    const last = merged.at(-1);
    if (last && last.color === piece.color && piece.s <= last.e) last.e = Math.max(last.e, piece.e);
    else merged.push({ ...piece });
  }
  return merged.map((p) => ({
    start: percent(line, p.s),
    width: percent(line, p.e) - percent(line, p.s),
    color: p.color,
  }));
}

/** The hour labels under a one night block: every six hours from the start. */
export function hourTicks(line: Timeline): { at: number; label: string }[] {
  const ticks: { at: number; label: string }[] = [];
  for (let minutes = 0; minutes < line.total; minutes += 360) {
    ticks.push({
      at: percent(line, minutes),
      label: String(Math.floor(mod(line.origin + minutes) / 60)).padStart(2, "0"),
    });
  }
  return ticks;
}

/** A block with more than one night and day (a holiday): the strip is labelled by day instead. */
export function isMultiDay(line: Timeline): boolean {
  return line.exit - line.entry > 30 * 60;
}

export interface SkyStop {
  /** Position on the strip, 0 to 100. */
  at: number;
  tone: "night" | "day";
}

/**
 * The sky behind the strip: day between sunrise and sunset, night between sunset and the next
 * sunrise, with a soft twilight around each. Sunrise and sunset are minutes of the day; they
 * move by a few minutes over a holiday, which a strip cannot show, so the same minutes are used
 * for every day of the block.
 */
export function skyStops(line: Timeline, sunrise: number, sunset: number, twilight = 40): SkyStop[] {
  const changes: { at: number; tone: "night" | "day" }[] = [];
  for (let day = -1; day <= Math.ceil(line.total / MINUTES_PER_DAY) + 1; day++) {
    const shift = MINUTES_PER_DAY * day - line.origin;
    changes.push({ at: sunrise + shift, tone: "day" }, { at: sunset + shift, tone: "night" });
  }
  changes.sort((a, b) => a.at - b.at);
  let tone = changes.filter((c) => c.at <= 0).at(-1)?.tone ?? "night";
  const stops: SkyStop[] = [{ at: 0, tone }];
  for (const change of changes) {
    if (change.at <= 0 || change.at >= line.total) continue;
    stops.push({ at: percent(line, change.at - twilight / 2), tone });
    stops.push({ at: percent(line, change.at + twilight / 2), tone: change.tone });
    tone = change.tone;
  }
  stops.push({ at: 100, tone });
  return stops;
}
