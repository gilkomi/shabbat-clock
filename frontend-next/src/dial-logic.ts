// Pure dial logic: no DOM, no Lit. It mirrors dial.py on the server so that what the user
// paints is exactly what the server stores (quarter-hour pins <-> "from"/"to" ranges).

export const SLOTS = 96;
export const SLOT_MINUTES = 15;
export const MINUTES_PER_DAY = 1440;

export interface Range {
  from: string;
  to: string;
}

export interface DialDisplay {
  zero: "top" | "bottom";
  direction: "cw" | "ccw";
  grid_minutes: 15 | 30;
}

export const DEFAULT_DISPLAY: DialDisplay = { zero: "top", direction: "cw", grid_minutes: 15 };

export function parseHHMM(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) throw new Error(`Invalid time ${value}`);
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (minutes > 59 || hours > 24 || (hours === 24 && minutes !== 0)) {
    throw new Error(`Invalid time ${value}`);
  }
  return hours * 60 + minutes;
}

export function formatHHMM(minutes: number): string {
  const wrapped = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

const toSlot = (minutes: number): number => Math.floor((minutes + SLOT_MINUTES / 2) / SLOT_MINUTES);

export function rangesToPins(ranges: Range[]): boolean[] {
  const pins = new Array<boolean>(SLOTS).fill(false);
  for (const item of ranges) {
    const start = parseHHMM(item.from);
    const end = parseHHMM(item.to);
    if (start === 0 && end === MINUTES_PER_DAY) return new Array<boolean>(SLOTS).fill(true);
    let index = toSlot(start) % SLOTS;
    const stop = toSlot(end) % SLOTS;
    if (index === stop) continue;
    while (index !== stop) {
      pins[index] = true;
      index = (index + 1) % SLOTS;
    }
  }
  return pins;
}

export function pinsToRanges(pins: boolean[]): Range[] {
  if (pins.length !== SLOTS) throw new Error(`Expected ${SLOTS} pins`);
  if (pins.every(Boolean)) return [{ from: "00:00", to: "24:00" }];
  if (!pins.some(Boolean)) return [];
  const anchor = pins.indexOf(false);
  const runs: Array<[number, number]> = [];
  let runStart: number | null = null;
  for (let step = 1; step <= SLOTS; step++) {
    const index = (anchor + step) % SLOTS;
    if (pins[index]) {
      if (runStart === null) runStart = index;
    } else if (runStart !== null) {
      runs.push([runStart, index]);
      runStart = null;
    }
  }
  runs.sort((a, b) => a[0] - b[0]);
  return runs.map(([first, stop]) => ({
    from: formatHHMM(first * SLOT_MINUTES),
    to: formatHHMM(stop * SLOT_MINUTES),
  }));
}

/** Angle in degrees (0 = straight up, clockwise positive) of the middle of a slot. */
export function slotAngle(slot: number, display: DialDisplay = DEFAULT_DISPLAY): number {
  const base = ((slot + 0.5) / SLOTS) * 360;
  const signed = display.direction === "cw" ? base : -base;
  return (((signed + (display.zero === "top" ? 0 : 180)) % 360) + 360) % 360;
}

/** The slot under an angle (the inverse of slotAngle). */
export function angleSlot(angle: number, display: DialDisplay = DEFAULT_DISPLAY): number {
  let value = angle - (display.zero === "top" ? 0 : 180);
  if (display.direction === "ccw") value = -value;
  value = ((value % 360) + 360) % 360;
  return Math.min(SLOTS - 1, Math.floor((value / 360) * SLOTS));
}

/** Angle of a point relative to the centre, 0 = up, clockwise. */
export function pointAngle(dx: number, dy: number): number {
  return (((Math.atan2(dx, -dy) * 180) / Math.PI) % 360 + 360) % 360;
}

/** The slots passed through from one slot to another along the shorter way round. */
export function slotsBetween(from: number, to: number): number[] {
  if (from === to) return [to];
  const forward = (to - from + SLOTS) % SLOTS;
  const backward = (from - to + SLOTS) % SLOTS;
  const step = forward <= backward ? 1 : -1;
  const count = Math.min(forward, backward);
  const result: number[] = [];
  for (let n = 1; n <= count; n++) result.push((from + step * n + SLOTS) % SLOTS);
  return result;
}

/** Quick settings of the editor. */
export const PRESETS: Record<string, (pins: boolean[]) => boolean[]> = {
  allOn: () => new Array<boolean>(SLOTS).fill(true),
  allOff: () => new Array<boolean>(SLOTS).fill(false),
  invert: (pins) => pins.map((pin) => !pin),
  offNight: () => rangesToPins([{ from: "09:00", to: "01:00" }]),
  eveningUntilMidnight: () => rangesToPins([{ from: "17:00", to: "24:00" }]),
};

export function onCount(pins: boolean[]): number {
  return pins.filter(Boolean).length;
}

/** Minute of day in a given IANA time zone (the Home Assistant one, not the browser's). */
export function minuteOfDay(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

export function formatTime(iso: string, timeZone: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

/** SVG path of a ring arc between two minutes of the day. */
export function arcPath(
  fromMinute: number,
  toMinute: number,
  radius: number,
  display: DialDisplay = DEFAULT_DISPLAY,
  centre = 100,
): string {
  const angleOf = (minute: number): number => {
    const base = (minute / MINUTES_PER_DAY) * 360;
    const signed = display.direction === "cw" ? base : -base;
    return (signed + (display.zero === "top" ? 0 : 180)) * (Math.PI / 180);
  };
  const point = (minute: number): string => {
    const a = angleOf(minute);
    return `${(centre + radius * Math.sin(a)).toFixed(2)} ${(centre - radius * Math.cos(a)).toFixed(2)}`;
  };
  const span = (((toMinute - fromMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const large = span > MINUTES_PER_DAY / 2 ? 1 : 0;
  const sweep = display.direction === "cw" ? 1 : 0;
  return `M ${point(fromMinute)} A ${radius} ${radius} 0 ${large} ${sweep} ${point(toMinute)}`;
}

/** Angle in degrees of an exact minute of the day. */
export function minuteAngle(minute: number, display: DialDisplay = DEFAULT_DISPLAY): number {
  const base = (minute / MINUTES_PER_DAY) * 360;
  const signed = display.direction === "cw" ? base : -base;
  return (((signed + (display.zero === "top" ? 0 : 180)) % 360) + 360) % 360;
}

/** With a 30 minute grid every touch covers a whole half hour (two quarter-hour pins). */
export function coarse(slots: number[]): number[] {
  const all = new Set<number>();
  for (const slot of slots) {
    const first = slot - (slot % 2);
    all.add(first);
    all.add(first + 1);
  }
  return [...all];
}
