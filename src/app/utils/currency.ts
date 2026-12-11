/**
 * Money formatting. SnapTap bills in more than one currency (USD, EUR, SAR…),
 * so every formatter takes the currency the amount is IN — always the one the
 * API sent with the amount (`currency` on the payload), never a constant and
 * never one cached elsewhere. The UI never converts; prices arrive final
 * (currency multiplier, regional and brand discounts are all applied by the
 * server — see snaptap-server/services/billing).
 *
 * Product prices are different: they are the BRAND's own prices, labelled in
 * the brand's `product_currency`, and also never converted.
 *
 * Components should use `useMoney()` (src/app/hooks/useMoney.ts), which binds
 * these to the active locale.
 */
export const BASE_CURRENCY = "USD";

/** Locale used when none is given (server code, emails, PDFs). */
export const DEFAULT_FORMAT_LOCALE = "en-US";

export type Amount = number | string | null | undefined;

export const toAmount = (amount: Amount): number => {
  const n = typeof amount === "string" ? parseFloat(amount) : amount ?? 0;
  return Number.isFinite(n) ? (n as number) : 0;
};

/** A currency's standard number of decimals (2 for USD/EUR/SAR/PKR, 0 for JPY). */
const minorUnits = (currency: string): number => {
  try {
    return (
      new Intl.NumberFormat(DEFAULT_FORMAT_LOCALE, { style: "currency", currency })
        .resolvedOptions().maximumFractionDigits ?? 2
    );
  } catch {
    return 2;
  }
};

const safeCurrency = (currency?: string | null) =>
  currency && /^[A-Z]{3}$/.test(currency) ? currency : BASE_CURRENCY;

function format(
  amount: Amount,
  currency: string | null | undefined,
  locale: string,
  min: (digits: number) => number,
  max: (digits: number) => number,
) {
  const code = safeCurrency(currency);
  const digits = minorUnits(code);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: min(digits),
    maximumFractionDigits: max(digits),
  }).format(toAmount(amount));
}

/** "$1,234.56" / "SAR 200.00" — invoices, totals, billed amounts. */
export const formatCurrency = (
  amount: Amount,
  currency: string | null | undefined = BASE_CURRENCY,
  locale: string = DEFAULT_FORMAT_LOCALE,
): string => format(amount, currency, locale, (d) => d, (d) => d);

/**
 * "$19" / "$19.50" — drops trailing zeros so plan headline prices and
 * product prices read cleanly.
 */
export const formatPrice = (
  amount: Amount,
  currency: string | null | undefined = BASE_CURRENCY,
  locale: string = DEFAULT_FORMAT_LOCALE,
): string => format(amount, currency, locale, () => 0, (d) => d);

/** Sub-cent friendly, for per-view rates ("$0.015", "SAR 0.075"). */
export const formatRate = (
  amount: Amount,
  currency: string | null | undefined = BASE_CURRENCY,
  locale: string = DEFAULT_FORMAT_LOCALE,
): string => format(amount, currency, locale, (d) => d, (d) => d + 2);

/** The currency's own symbol or code as the locale writes it ("$", "SAR", "€"). */
export const currencySymbol = (
  currency: string | null | undefined,
  locale: string = DEFAULT_FORMAT_LOCALE,
): string => {
  const code = safeCurrency(currency);
  const part = new Intl.NumberFormat(locale, { style: "currency", currency: code })
    .formatToParts(0)
    .find((p) => p.type === "currency");
  return part?.value ?? code;
};

/** "Saudi riyal" in the locale's language, falling back to the code. */
export const currencyName = (
  currency: string | null | undefined,
  locale: string = DEFAULT_FORMAT_LOCALE,
): string => {
  const code = safeCurrency(currency);
  try {
    return new Intl.DisplayNames([locale], { type: "currency" }).of(code) ?? code;
  } catch {
    return code;
  }
};
