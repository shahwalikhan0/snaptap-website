import api from "@/app/utils/api";
import { ENDPOINTS } from "@/app/utils/endpoints";
import { fetchProducts } from "@/app/app/inventory/services/inventoryApi";
import type { BrandCounts, InsightsRange, ViewsAnalytics } from "../types";

export async function fetchViewsAnalytics(range: InsightsRange): Promise<ViewsAnalytics> {
  const res = await api.get(`${ENDPOINTS.PRODUCT_VIEWS_ANALYTICS}?range=${range}`);
  return res.data;
}

/**
 * Live and inactive product counts, read from the product rows the same way
 * the inventory's tabs are — not from brand/detail's stored counters, which
 * can drift from the real rows (seen: counters at 0 with a live product).
 */
export async function fetchBrandCounts(): Promise<BrandCounts> {
  const [active, inactive] = await Promise.all([
    fetchProducts(1, 1, "", "active"),
    fetchProducts(1, 1, "", "inactive"),
  ]);
  return {
    active_products: Number(active.data?.total ?? 0),
    in_active_products: Number(inactive.data?.total ?? 0),
  };
}

// The plan and this period's usage come from the subscription endpoint, the
// same one Billing & Plan reads — computed on the server, never here.
export { fetchSubscription, type SubscriptionState } from "@/app/app/subscription-page/services/subscriptionApi";
