// Dates and countdowns for the Shabbat times (pure, so they are tested without a browser).
// Everything is shown in the Home Assistant time zone, never the browser's.

/** "Friday, 6.11, 16:29" in the given language and time zone. */
export function formatWhen(iso: string, timeZone: string, locale?: string): string {
  const day = new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "numeric",
  }).format(new Date(iso));
  const time = new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
  return `${day}, ${time}`;
}

/** "in 3 days", "in 5 hours", "in 20 minutes", or "" when the moment has passed. */
export function countdown(nowIso: string, targetIso: string, locale?: string): string {
  const minutes = Math.round((new Date(targetIso).getTime() - new Date(nowIso).getTime()) / 60000);
  if (minutes <= 0) return "";
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "always" });
  if (minutes >= 48 * 60) return rtf.format(Math.floor(minutes / 1440), "day");
  if (minutes >= 90) return rtf.format(Math.round(minutes / 60), "hour");
  return rtf.format(minutes, "minute");
}

const ONES = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
const TENS = ["", "י", "כ", "ל"];

/** 1..30 as Hebrew letters: 5 -> ה׳, 15 -> ט״ו, 26 -> כ״ו (15 and 16 avoid spelling God's name). */
export function hebrewNumeral(n: number): string {
  if (n < 1 || n > 30) return String(n);
  let letters: string;
  if (n === 15) letters = "טו";
  else if (n === 16) letters = "טז";
  else letters = TENS[Math.floor(n / 10)] + ONES[n % 10];
  return letters.length === 1 ? `${letters}׳` : `${letters.slice(0, -1)}״${letters.slice(-1)}`;
}

/**
 * The Hebrew date of a moment, in the Home Assistant time zone ("26 Heshvan", "כ״ו בחשוון").
 * A Jewish day begins at nightfall, so for a moment after nightfall (the end of Shabbat) pass
 * `afterNightfall` to get the date of the day that has just begun.
 */
export function hebrewDate(
  iso: string,
  timeZone: string,
  locale = "en",
  afterNightfall = false,
): string {
  const moment = new Date(new Date(iso).getTime() + (afterNightfall ? 24 * 3600 * 1000 : 0));
  const language = locale.split("-")[0];
  const formatter = new Intl.DateTimeFormat(`${language}-u-ca-hebrew`, {
    timeZone,
    day: "numeric",
    month: "long",
  });
  if (language !== "he") return formatter.format(moment);
  return formatter
    .formatToParts(moment)
    .map((part) => (part.type === "day" ? hebrewNumeral(Number(part.value)) : part.value))
    .join("");
}
