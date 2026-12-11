"use client";

import { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import {
  fetchCountries,
  fetchCurrencies,
  type Country,
  type CurrencyOption,
} from "@/app/app/services/countryApi";

/**
 * The country list from GET /country. Every country picker on the site reads
 * it through here — there is no hardcoded fallback list, on purpose: a stale
 * copy is how the website and the admin portal drifted from the server.
 */
export function useCountries() {
  const [countries, setCountries] = useState<Country[] | null>(null);
  const [suggested, setSuggested] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(false);
    fetchCountries()
      .then((list) => {
        if (cancelled) return;
        setCountries(list.countries);
        setSuggested(list.suggested);
      })
      .catch((err: unknown) => {
        console.error("Failed to load the country list:", err);
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const byCode = useCallback(
    (code: string | null | undefined) => countries?.find((c) => c.code === code) ?? null,
    [countries],
  );

  return { countries, suggested, loading: countries === null && !error, error, retry, byCode };
}

/** Enabled currencies from GET /currency, for the product-currency picker. */
export function useCurrencies() {
  const [currencies, setCurrencies] = useState<CurrencyOption[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchCurrencies()
      .then((list) => !cancelled && setCurrencies(list))
      .catch((err: unknown) => {
        console.error("Failed to load currencies:", err);
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { currencies, error };
}

const VISITOR_COUNTRY_COOKIE = "st_country";

/**
 * The country a visitor is seeing prices for, on the public pricing pages and
 * as the signup default: what they last picked (cookie), else the server's
 * guess from their IP, else none (USD list prices).
 *
 * A visitor corrects a wrong guess (VPN, travel) by picking a COUNTRY — the
 * same rule billing uses — never a currency.
 */
export function useVisitorCountry() {
  const { countries, suggested, loading, error, retry, byCode } = useCountries();
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    setPicked(Cookies.get(VISITOR_COUNTRY_COOKIE) ?? null);
  }, []);

  const candidate = picked ?? suggested;
  // Only a country still in the list counts; a stale cookie falls back.
  const country = countries && candidate && byCode(candidate) ? candidate : null;

  const setCountry = useCallback((code: string | null) => {
    setPicked(code);
    if (code) {
      Cookies.set(VISITOR_COUNTRY_COOKIE, code, { expires: 365, sameSite: "lax" });
    } else {
      Cookies.remove(VISITOR_COUNTRY_COOKIE);
    }
  }, []);

  return {
    country,
    setCountry,
    /** The billing currency for `country`, or null when prices are USD list. */
    currency: byCode(country)?.currency ?? null,
    countries,
    loading,
    error,
    retry,
  };
}
