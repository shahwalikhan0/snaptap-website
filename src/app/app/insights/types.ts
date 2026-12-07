/** Mirrors the server's ranges in services/product/analyticsService.js. */
export type InsightsRange = "7d" | "30d" | "90d" | "12m";

export interface ViewsPoint {
  /** UTC bucket start, `YYYY-MM-DD` — a day, or the 1st of a month for 12m. */
  date: string;
  views: number;
  /** The same bucket one period earlier. */
  previous: number;
}

export interface TopProduct {
  id: number;
  name: string;
  image_url: string | null;
  is_active: boolean;
  views: number;
  previous_views: number;
}

/** GET /product/brand-analytics/views */
export interface ViewsAnalytics {
  range: InsightsRange;
  unit: "day" | "month";
  start: string;
  series: ViewsPoint[];
  total: number;
  previous_total: number;
  products_viewed: number;
  previous_products_viewed: number;
  top_products: TopProduct[];
}

/** Product counts by status, from the product list endpoint. */
export interface BrandCounts {
  active_products: number;
  in_active_products: number;
}
