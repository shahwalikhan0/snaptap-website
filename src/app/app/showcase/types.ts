/** One product as `GET /product/showcase/:brandId` returns it. */
export interface ShowcaseProduct {
  id: number;
  name: string;
  description: string | null;
  /** A Prisma Decimal, so it arrives as a string ("1200.00"). `null` if unset. */
  price: string | number | null;
  /** The brand's product currency, attached from the page response. */
  currency?: string;
  image_url: string | null;
  qr_code_url: string | null;
  /**
   * The AR viewer URL once conversion finishes. While the model is still
   * converting the server stores the literal string `"processing"`, so a
   * truthy check is not enough — use `isModelReady()`.
   */
  model_url: string | null;
  category: string | null;
  rating: number | null;
  rating_count: number | null;
}

/** What the showcase shows about the brand itself. */
export interface ShowcaseBrand {
  name: string;
  logo_url: string | null;
  description: string | null;
  /** The currency the brand labels its product prices in. */
  currency?: string;
}

export interface ShowcaseCategory {
  name: string;
  /** Live products in it, across the whole showcase. */
  count: number;
}

export interface ShowcasePage {
  /** Kept for older clients; `brand.name` is the same value. */
  brand_name: string;
  brand?: ShowcaseBrand;
  /** The brand's product currency; absent from older servers (= USD). */
  currency?: string;
  products: ShowcaseProduct[];
  total: number;
  hasMore: boolean;
  page: number;
  limit: number;
  /** Page 1 only: every category, counted over the whole showcase. */
  categories?: ShowcaseCategory[];
  /** Page 1 only: live products with no category. */
  uncategorized?: number;
}

/** Why the showcase could not be shown, so the page can say something useful. */
export type ShowcaseErrorKind = "unavailable" | "not-found" | "network";

export const isModelReady = (p: ShowcaseProduct): p is ShowcaseProduct & {
  model_url: string;
} => typeof p.model_url === "string" && /^https?:\/\//.test(p.model_url);
