"use client";

import { useMemo } from "react";
import {
  formatCurrency,
  formatPrice,
  formatRate,
  currencySymbol,
  currencyName,
  type Amount,
} from "@/app/utils/currency";
import { useFormatLocale } from "./useFormatLocale";

/**
 * The money formatters, bound to the active locale. Every amount must be
 * passed WITH its currency — the one the API sent alongside it.
 */
export function useMoney() {
  const locale = useFormatLocale();
  return useMemo(
    () => ({
      locale,
      currency: (amount: Amount, currency?: string | null) => formatCurrency(amount, currency, locale),
      price: (amount: Amount, currency?: string | null) => formatPrice(amount, currency, locale),
      rate: (amount: Amount, currency?: string | null) => formatRate(amount, currency, locale),
      symbol: (currency?: string | null) => currencySymbol(currency, locale),
      name: (currency?: string | null) => currencyName(currency, locale),
    }),
    [locale],
  );
}
