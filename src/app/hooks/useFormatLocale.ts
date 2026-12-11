"use client";

import { useLocale } from "next-intl";
import { formatLocaleOf } from "@/i18n/config";

/**
 * The locale numbers, dates and money are formatted in: the site language,
 * with Arabic pinned to the Gregorian calendar and Western digits
 * (see formatLocaleOf).
 */
export function useFormatLocale(): string {
  return formatLocaleOf(useLocale());
}
