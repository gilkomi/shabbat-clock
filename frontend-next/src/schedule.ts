// The list of time ranges under a clock (pure, so it is tested without a browser).

import { MINUTES_PER_DAY, parseHHMM } from "./dial-logic.ts";

export interface ScheduleItem {
  from: string;
  to: string;
  /** What happens in that range ("on", "cool 24°"); empty for a plain "on" range. */
  text: string;
  /** True while the current moment is inside the range. */
  current: boolean;
  /** Colour of the matching arc on a device ring, if any. */
  color?: string;
}

/** Is a minute of the day inside a range? Ranges may pass midnight; 00:00-24:00 is the whole day. */
export function containsMinute(from: string, to: string, minute: number): boolean {
  const start = parseHHMM(from);
  const end = parseHHMM(to);
  if (start === 0 && end === MINUTES_PER_DAY) return true;
  const m = ((minute % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const stop = end % MINUTES_PER_DAY;
  return start <= stop ? m >= start && m < stop : m >= start || m < stop;
}

/** The ranges in which a light zone is on, sorted by start. */
export function zoneSchedule(
  ranges: { from: string; to: string }[],
  nowMinute: number,
): ScheduleItem[] {
  return [...ranges]
    .sort((a, b) => parseHHMM(a.from) - parseHHMM(b.from))
    .map((r) => ({ ...r, text: "", current: containsMinute(r.from, r.to, nowMinute) }));
}

/** The windows of a device in time order, with their settings written out. */
export function deviceSchedule(
  windows: { id: string; from: string; to: string; settings: Record<string, any> }[],
  describe: (settings: Record<string, any>) => string,
  activeWindow: string | null,
  colors: string[],
): ScheduleItem[] {
  return windows
    .map((w, index) => ({ w, index }))
    .sort((a, b) => parseHHMM(a.w.from) - parseHHMM(b.w.from))
    .map(({ w, index }) => ({
      from: w.from,
      to: w.to,
      text: describe(w.settings),
      current: w.id === activeWindow,
      color: colors[index % colors.length],
    }));
}
