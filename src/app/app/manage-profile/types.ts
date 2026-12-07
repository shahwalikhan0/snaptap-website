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
  /** ISO 3166-1 alpha-2 — drives Safepay billing + regional pricing */
  country: string;
  location: string;
}
