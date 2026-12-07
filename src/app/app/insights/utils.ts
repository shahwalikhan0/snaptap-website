import type { InsightsRange } from "./types";

export const RANGE_OPTIONS: { id: InsightsRange; label: string; long: string }[] = [
  { id: "7d", label: "7D", long: "last 7 days" },
  { id: "30d", label: "30D", long: "last 30 days" },
  { id: "90d", label: "90D", long: "last 90 days" },
  { id: "12m", label: "12M", long: "last 12 months" },
];

export const rangeLong = (r: InsightsRange) =>
  RANGE_OPTIONS.find((o) => o.id === r)?.long ?? "this period";

/** The server's buckets are UTC dates; format them in UTC so a bucket never
 *  shows as the day before in a timezone west of Greenwich. */
export function formatBucket(date: string, unit: "day" | "month", long = false) {
  const d = new Date(`${date}T00:00:00Z`);
  const opts: Intl.DateTimeFormatOptions =
    unit === "month"
      ? { month: long ? "long" : "short", year: long ? "numeric" : undefined, timeZone: "UTC" }
      : { month: "short", day: "numeric", year: long ? "numeric" : undefined, timeZone: "UTC" };
  return d.toLocaleDateString(undefined, opts);
}

export const formatCount = (n: number) => n.toLocaleString();

export interface Delta {
  /** Display text: "+12%", "−3%", "New", or "No change". */
  text: string;
  direction: "up" | "down" | "flat";
}

/**
 * Change against the previous period. A percentage from zero is meaningless
 * (it is infinite), so growth from nothing reads "New" rather than "+∞%".
 * Returns null when both periods are empty — there is nothing to compare.
 */
export function delta(current: number, previous: number): Delta | null {
  if (current === 0 && previous === 0) return null;
  if (previous === 0) return { text: "New", direction: "up" };
  const pct = ((current - previous) / previous) * 100;
  if (Math.abs(pct) < 0.5) return { text: "No change", direction: "flat" };
  const rounded = Math.abs(pct) >= 10 ? Math.round(pct) : Math.round(pct * 10) / 10;
  return {
    text: `${rounded > 0 ? "+" : "−"}${Math.abs(rounded)}%`,
    direction: rounded > 0 ? "up" : "down",
  };
}
