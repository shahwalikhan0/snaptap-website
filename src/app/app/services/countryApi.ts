import { publicApi } from "@/app/utils/api";
import { ENDPOINTS } from "@/app/utils/endpoints";

/** One country as GET /country sends it. */
export interface Country {
  /** ISO 3166-1 alpha-2. */
  code: string;
  /** English name; display a localised one via `countryName()`. */
  name: string;
  /** The currency a brand in this country is billed in. */
  currency: string;
}

export interface CountryList {
  countries: Country[];
  /** The visitor's country guessed from their IP, if it is in the list. */
  suggested: string | null;
}

export interface CurrencyOption {
  code: string;
  name: string;
  minor_units: number;
}

/**
 * The list is the same for everyone and changes rarely, so it is fetched
 * once per page load and shared by every picker on the page. A failure is
 * not cached, so the next caller (e.g. a Retry button) tries again.
 */
let countriesRequest: Promise<CountryList> | null = null;

export function fetchCountries(): Promise<CountryList> {
  if (!countriesRequest) {
    countriesRequest = publicApi
      .get<CountryList>(ENDPOINTS.COUNTRY_LIST)
      .then((res) => ({
        countries: Array.isArray(res.data?.countries) ? res.data.countries : [],
        suggested: res.data?.suggested ?? null,
      }))
      .catch((err) => {
        countriesRequest = null;
        throw err;
      });
  }
  return countriesRequest;
}

let currenciesRequest: Promise<CurrencyOption[]> | null = null;

export function fetchCurrencies(): Promise<CurrencyOption[]> {
  if (!currenciesRequest) {
    currenciesRequest = publicApi
      .get<{ currencies: CurrencyOption[] }>(ENDPOINTS.CURRENCY_LIST)
      .then((res) => (Array.isArray(res.data?.currencies) ? res.data.currencies : []))
      .catch((err) => {
        currenciesRequest = null;
        throw err;
      });
  }
  return currenciesRequest;
}

/** The country's name in `locale` ("المملكة العربية السعودية"), else the API's English one. */
export function countryName(country: Pick<Country, "code" | "name">, locale: string): string {
  try {
    const name = new Intl.DisplayNames([locale], { type: "region" }).of(country.code);
    return name && name !== country.code ? name : country.name;
  } catch {
    return country.name;
  }
}
