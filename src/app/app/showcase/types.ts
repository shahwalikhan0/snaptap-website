/** One product as `GET /product/showcase/:brandId` returns it. */
export interface ShowcaseProduct {
  id: number;
  name: string;
  description: string | null;
  /** A Prisma Decimal, so it arrives as a string ("1200.00"). `null` if unset. */
  price: string | number | null;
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

export interface ShowcasePage {
  brand_name: string;
  products: ShowcaseProduct[];
  total: number;
  hasMore: boolean;
  page: number;
  limit: number;
}

/** Why the showcase could not be shown, so the page can say something useful. */
export type ShowcaseErrorKind = "unavailable" | "not-found" | "network";

export const isModelReady = (p: ShowcaseProduct): p is ShowcaseProduct & {
  model_url: string;
} => typeof p.model_url === "string" && /^https?:\/\//.test(p.model_url);
