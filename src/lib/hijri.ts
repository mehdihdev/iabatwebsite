// The Hijri date in the top bar.
//
// Islamic months begin with the sighting of the new moon, so no calculated calendar
// matches IABAT's announced date every month. The date is the standard calculated
// (islamic-civil) calendar, the same one the IABAT iPhone app uses, plus a day
// adjustment that IABAT controls in public/hijri-offset.json:
//
//   { "offset": 0 }
//
// When a new month is announced and the date is a day off, change the number
// (-1 shows one day earlier, +1 one day later) and redeploy. The file is served at
// https://www.iabat.org/hijri-offset.json, which the iPhone app also reads, so one
// change corrects both the website and the app.
//
// The date changes at midnight in the selected location's time zone.

export const HIJRI_OFFSET_URL = "/hijri-offset.json";
export const DEFAULT_HIJRI_OFFSET = 0;
// Larger values are ignored as typos: a sighting never moves the date by more than this.
const MAX_OFFSET = 2;

const formatter = new Intl.DateTimeFormat("en-US-u-ca-islamic-civil", {
  timeZone: "UTC",
  day: "2-digit",
  month: "long",
  year: "numeric",
});

/** Hijri date for a calendar day (e.g. "03 Rajab 1448 AH"), moved by `offset` days. */
export function hijriDateFor(day: { y: number; mo: number; d: number }, offset: number): string {
  // Noon UTC on that day, so the conversion can never slip into a neighbouring day.
  const ms = Date.UTC(day.y, day.mo - 1, day.d + offset, 12);
  const p: Record<string, string> = {};
  for (const { type, value } of formatter.formatToParts(new Date(ms))) p[type] = value;
  return `${p.day} ${p.month} ${p.year} AH`;
}

/** Reads the offset from hijri-offset.json; null for anything unexpected. */
export function parseHijriOffset(json: unknown): number | null {
  const v = (json as { offset?: unknown } | null)?.offset;
  return typeof v === "number" && Number.isInteger(v) && Math.abs(v) <= MAX_OFFSET ? v : null;
}

export async function fetchHijriOffset(): Promise<number> {
  try {
    const res = await fetch(HIJRI_OFFSET_URL, { cache: "no-store" });
    if (!res.ok) return DEFAULT_HIJRI_OFFSET;
    return parseHijriOffset(await res.json()) ?? DEFAULT_HIJRI_OFFSET;
  } catch {
    return DEFAULT_HIJRI_OFFSET;
  }
}
