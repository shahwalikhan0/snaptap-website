export interface Product {
  id: number;
  name: string;
  price: number | string | null;
  /**
   * The brand's product currency (brand_detail.product_currency), attached
   * from the list/detail response. Prices are never converted.
   */
  currency?: string;
  description: string | null;
  category: string;
  brand_id: number;
  model_url: string | null;
  qr_code_url: string | null;
  image_url: string | null;
  glb_file_url?: string | null;
  is_active: boolean;
  created_at: string;
  views?: number;
  status?: string;
}

export type StatusFilter = "all" | "active" | "inactive";

/** Mirrors the server's whitelist in services/product/queryService.js. */
export type SortKey = "newest" | "oldest" | "name_asc" | "name_desc" | "price_desc" | "price_asc";

export type ViewMode = "grid" | "list";
