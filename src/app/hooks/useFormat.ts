"use client";

import { useMemo } from "react";
import { useFormatLocale } from "./useFormatLocale";

type DateInput = string | number | Date | null | undefined;

const toDate = (d: DateInput) => (d === null || d === undefined || d === "" ? null : new Date(d));

/**
 * Dates and plain numbers in the site language — Gregorian calendar and
 * Western digits in Arabic too (see formatLocaleOf). Use this instead of
 * dayjs `.format("MMM D, YYYY")` and bare `.toLocaleString()` for anything a
 * person reads: dayjs formats in English whatever the language, and a bare
 * toLocaleString() uses the browser's locale, not the site's.
 *
 * Numbers that go into a translated message are passed PRE-FORMATTED
 * (`t("views", { n: fmt.number(count) })`), never through ICU's `#`, so the
 * digits are guaranteed Western in every browser.
 */
export function useFormat() {
  const locale = useFormatLocale();
  return useMemo(() => {
    const date = (d: DateInput, opts: Intl.DateTimeFormatOptions) => {
      const v = toDate(d);
      return v && !Number.isNaN(v.getTime()) ? new Intl.DateTimeFormat(locale, opts).format(v) : "";
    };
    return {
      locale,
      /** "Dec 10, 2026" / "10 ديسمبر 2026" */
      date: (d: DateInput) => date(d, { year: "numeric", month: "short", day: "numeric" }),
      /** "Dec 10" */
      dayMonth: (d: DateInput) => date(d, { month: "short", day: "numeric" }),
      /** "December 2026" */
      monthYear: (d: DateInput) => date(d, { year: "numeric", month: "long" }),
      dateTime: (d: DateInput) =>
        date(d, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
      number: (n: number | string | null | undefined, opts?: Intl.NumberFormatOptions) =>
        new Intl.NumberFormat(locale, opts).format(Number(n ?? 0) || 0),
    };
  }, [locale]);
}
