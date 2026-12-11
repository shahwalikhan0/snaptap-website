import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";

export interface Plan {
  id: number;
  name: string;
  monthly_price: number;
  features: string[] | string;
  description?: string;
}

// The per-model-view rate is deliberately NOT listed here — it comes from the
// plan's live `per_view_rate` (already regionally adjusted by the API) and is
// rendered by the shared PlanCard, so the price shown can never drift from the price billed.
export const featuresMap: Record<number, string[]> = {
  1: [
    "Up to 20 products in inventory",
    "3D model generation",
    "QR code for each product",
    "Direct share links for each product",
    "Web-embeddable AR viewer",
    "Inventory dashboard",
    "Product Analytics",
    "Email support",
  ],
  2: [
    "Up to 50 products in inventory",
    "3D model generation",
    "QR code for each product",
    "Direct share links for each product",
    "Web-embeddable AR viewer",
    "Inventory management",
    "Product Analytics",
    "Email support",
  ],
  3: [
    "Up to 80 products in inventory",
    "3D model generation",
    "QR code for each product",
    "Direct share links for each product",
    "Web-embeddable AR viewer",
    "Inventory management",
    "Product Analytics",
    "Email support",
  ],
};

// ── Translated feature lists ──
// The same lists as featuresMap, as message keys (pricing.features.*), so the
// plan details read in the site language. featuresMap above stays for any
// caller not yet translated.
type FeatureKey =
  | "modelGeneration"
  | "qrCode"
  | "shareLinks"
  | "embeddableViewer"
  | "inventoryDashboard"
  | "inventoryManagement"
  | "analytics"
  | "emailSupport";

const COMMON_TAIL: FeatureKey[] = ["modelGeneration", "qrCode", "shareLinks", "embeddableViewer"];
const PLAN_FEATURES: Record<number, { products: number; keys: FeatureKey[] }> = {
  1: { products: 20, keys: [...COMMON_TAIL, "inventoryDashboard", "analytics", "emailSupport"] },
  2: { products: 50, keys: [...COMMON_TAIL, "inventoryManagement", "analytics", "emailSupport"] },
  3: { products: 80, keys: [...COMMON_TAIL, "inventoryManagement", "analytics", "emailSupport"] },
};

/**
 * `features(planId)` → the plan's feature list in the site language.
 * `customProducts` sizes the Custom plan, which shares plan 3's list.
 */
export function usePlanFeatures() {
  const t = useTranslations("pricing.features");
  const fmt = useFormat();
  return (planId: number, customProducts?: number): string[] => {
    const plan = customProducts !== undefined ? PLAN_FEATURES[3] : PLAN_FEATURES[planId];
    if (!plan) return [];
    const products = customProducts ?? plan.products;
    return [
      t("productsInInventory", { n: products, count: fmt.number(products) }),
      ...plan.keys.map((k) => t(k)),
    ];
  };
}
