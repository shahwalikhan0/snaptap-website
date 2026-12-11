/**
 * Languages the website speaks. English is the default and the fallback for
 * any missing string; Arabic is Modern Standard Arabic (`ar`), one version for
 * every Arabic-speaking market — see snaptap-server/CURRENCY_AND_LANGUAGE_PLAN.md
 * § "Which Arabic".
 *
 * The language is a cookie, not a URL prefix: there is one URL per page, so
 * every QR code, share link and canonical URL stays valid.
 */
export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** next-intl's conventional cookie name. Read on the server and the client. */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (v: unknown): v is Locale =>
  typeof v === "string" && (LOCALES as readonly string[]).includes(v);

export const dirOf = (locale: string): "rtl" | "ltr" => (locale === "ar" ? "rtl" : "ltr");

/**
 * The BCP 47 tag numbers, dates and money are formatted with.
 *
 * Arabic forces the Gregorian calendar (`ca-gregory`) and Western digits
 * (`nu-latn`): `ar-SA` alone gives the Hijri calendar and Arabic-Indic
 * digits, which is wrong for invoices, billing dates and prices that must
 * match what the card statement says.
 */
export const formatLocaleOf = (locale: string): string =>
  locale === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-US";

/** Each language's name in itself, for the switcher. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
};
