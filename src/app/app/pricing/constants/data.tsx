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
