import api from "@/app/utils/api";
import { ENDPOINTS } from "@/app/utils/endpoints";
import { PlanType } from "../../types/plan";

/**
 * Plans priced for `country` (ISO alpha-2), or — when the visitor is signed in
 * as a brand — for that brand's own billing currency and discount: the
 * authenticated client sends the token and the server prefers the brand. The
 * client never sends a currency; it follows from the country.
 */
export async function fetchAllPlans(country?: string | null): Promise<PlanType[]> {
  const res = await api.get(ENDPOINTS.PACKAGE_LIST, {
    params: country ? { country } : undefined,
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function fetchPlans(country?: string | null): Promise<PlanType[]> {
  const all = await fetchAllPlans(country);
  return all.filter((p) => [1, 2, 3].includes(p.id));
}

export interface CustomPlanQuote {
  scans: number;
  amount: number;
  currency: string;
  country?: string | null;
  per_view_rate?: number;
  included_views?: number;
}

/**
 * Server-computed price for the Custom plan's scan slider. The formula, the
 * currency and the regional discount live on the server, so the quote shown
 * here is always the amount that will actually be billed.
 */
export async function fetchCustomPlanQuote(
  scans: number,
  country?: string | null,
): Promise<CustomPlanQuote> {
  const res = await api.get(ENDPOINTS.PACKAGE_QUOTE, {
    params: { scans, ...(country ? { country } : {}) },
  });
  return res.data;
}

interface UpdatePlanPayload {
  subscribed_package_id: number;
  total_scans?: number;
}

export async function updatePlanDetail(payload: UpdatePlanPayload) {
  return api.put(ENDPOINTS.BRAND_UPDATE_DETAIL, payload);
}
