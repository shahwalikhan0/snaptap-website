export type SectionKey = "profile" | "brand" | "account";

export interface ProfileDraft {
  username: string;
  name: string;
  description: string;
  /** A data URL once a new photo is picked; `null` for none. */
  image_url: string | null;
}

export interface BrandDraft {
  website_url: string;
  category: string;
  phone: string;
  /** ISO 3166-1 alpha-2 — decides the billing currency and regional pricing. */
  country: string;
  location: string;
  /** The label on the brand's own product prices. Never converted. */
  product_currency: string;
}

/** Read-only: billing currency follows the country and is never picked. */
export interface BillingCurrencyInfo {
  billing_currency: string;
  /** Set when a country change moves billing at the next renewal. */
  next_billing_currency: string | null;
  next_billing_currency_from: string | null;
}
