import type { InsightsRange } from "./types";

/** The range picker's options. Labels live in `insights.range.<id>`. */
export const RANGE_OPTIONS: { id: InsightsRange }[] = [
  { id: "7d" },
  { id: "30d" },
  { id: "90d" },
  { id: "12m" },
];

/** The server's buckets are UTC dates; format them in UTC so a bucket never
 *  shows as the day before in a timezone west of Greenwich. `locale` is the
 *  site's format locale (useFormatLocale). */
export function formatBucket(date: string, unit: "day" | "month", locale: string, long = false) {
  const d = new Date(`${date}T00:00:00Z`);
  const opts: Intl.DateTimeFormatOptions =
    unit === "month"
      ? { month: long ? "long" : "short", year: long ? "numeric" : undefined, timeZone: "UTC" }
      : { month: "short", day: "numeric", year: long ? "numeric" : undefined, timeZone: "UTC" };
  return d.toLocaleDateString(locale, opts);
}

export const formatCount = (n: number, locale: string) => n.toLocaleString(locale);

export interface Delta {
  /** "new": growth from nothing; "flat": no change; "change": see `pct`. */
  kind: "new" | "flat" | "change";
  /** Signed percentage for "change", already rounded. */
  pct?: number;
  direction: "up" | "down" | "flat";
}

/**
 * Change against the previous period. A percentage from zero is meaningless
 * (it is infinite), so growth from nothing reads "New" rather than "+∞%".
 * Returns null when both periods are empty — there is nothing to compare.
 */
export function delta(current: number, previous: number): Delta | null {
  if (current === 0 && previous === 0) return null;
  if (previous === 0) return { kind: "new", direction: "up" };
  const pct = ((current - previous) / previous) * 100;
  if (Math.abs(pct) < 0.5) return { kind: "flat", direction: "flat" };
  const rounded = Math.abs(pct) >= 10 ? Math.round(pct) : Math.round(pct * 10) / 10;
  return { kind: "change", pct: rounded, direction: rounded > 0 ? "up" : "down" };
}

/** "+12%" / "−3%" in the site's number format. */
export const formatPct = (pct: number, locale: string) =>
  `${pct > 0 ? "+" : "−"}${Math.abs(pct).toLocaleString(locale)}%`;
