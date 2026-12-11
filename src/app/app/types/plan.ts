// {
//     "id": 1,
//     "name": "Basic",
//     "monthly_price": 10,
//     "yearly_price": 110,
//     "description": "Basic to start with",
//     "scans": 5
//   },

export type PlanType = {
  id: number;
  name: string;
  monthly_price: number;
  yearly_price: number;
  description: string;
  scans: number;
  /**
   * The product limit as `GET /package` actually sends it. `scans` above is
   * only set client-side (the custom plan's slider); read the limit through
   * `planProductLimit()`, which takes whichever is present.
   */
  total_scans?: number;
  /** Price per model view, in `currency`. Decimal from the API, so it may arrive as a string. */
  per_view_rate?: number | string;
  /**
   * The currency every price on this plan is in — the server prices plans for
   * a country (or for the signed-in brand). Absent on very old API builds,
   * which only ever sent USD.
   */
  currency?: string;
  /**
   * Views included in the base fee each calendar month; only the excess is
   * billed at per_view_rate. Resets monthly and never carries over — unlike
   * the product inventory, which is a standing capacity that never resets.
   */
  included_views?: number;
  /** Custom plans are sized by the customer and priced by formula. */
  is_custom?: boolean;
};

/** How many products a plan holds, whichever field carried it. */
export const planProductLimit = (p: PlanType): number | undefined => {
  const n = p.scans ?? p.total_scans;
  return typeof n === "number" && Number.isFinite(n) ? n : undefined;
};
