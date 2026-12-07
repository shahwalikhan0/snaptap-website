import { Icon } from "@iconify/react";

import { Badge } from "../../components/ui";
import { FeatureSplit } from "./FeatureSplit";

/**
 * A sketch of the inventory, built from the same Badge the real one uses
 * ("Live" / "Inactive"). The view bars carry no numbers on purpose: a
 * made-up figure on a product page reads as a claim.
 */
const ROWS = [
  { name: "Lounge chair", category: "Furniture", live: true, views: 0.86 },
  { name: "Table lamp", category: "Lighting", live: true, views: 0.58 },
  { name: "Side table", category: "Furniture", live: true, views: 0.34 },
  { name: "Floor vase", category: "Decor", live: false, views: 0 },
];

function DashboardSketch() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-card border border-surface-line bg-surface-inset p-4 sm:p-6"
    >
      <div className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-brand/10 blur-3xl" />
      <div className="relative rounded-card border border-surface-line bg-surface-card shadow-card">
        <div className="flex items-center justify-between border-b border-surface-line px-4 py-3">
          <span className="text-sm font-semibold text-content">Inventory</span>
          <span className="flex items-center gap-1.5 text-xs text-content-subtle">
            <Icon icon="solar:chart-2-linear" width={14} />
            AR views, this month
          </span>
        </div>
        <ul className="divide-y divide-surface-line">
          {ROWS.map((r) => (
            <li key={r.name} className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-surface-inset text-content-subtle">
                <Icon icon="solar:box-minimalistic-linear" width={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-content">{r.name}</span>
                <span className="block text-xs text-content-subtle">{r.category}</span>
              </span>
              <span className="hidden w-24 sm:block">
                <span className="block h-1.5 overflow-hidden rounded-full bg-surface-inset">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${r.views * 100}%` }} />
                </span>
              </span>
              <Badge tone={r.live ? "success" : "neutral"}>{r.live ? "Live" : "Inactive"}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ManageSection() {
  return (
    <FeatureSplit
      id="manage"
      reverse
      className="border-y border-surface-line bg-surface-inset/50"
      eyebrow="Manage"
      title="Every product, one dashboard."
      intro="Your catalog, its QR codes and how often customers open each product, in one place."
      points={[
        {
          icon: "solar:box-minimalistic-linear",
          title: "Your inventory",
          text: "Each product with its image, category, QR code and AR link. Edit the details whenever they change.",
        },
        {
          icon: "solar:eye-closed-linear",
          title: "Live or hidden",
          text: "Take a product off sale and hide it: it leaves your showcase and its QR code stops opening it. Make it live again in one click.",
        },
        {
          icon: "solar:chart-2-linear",
          title: "Insights",
          text: "AR views for every product, compared with the period before, so you can see what customers actually open.",
        },
      ]}
      visual={<DashboardSketch />}
    />
  );
}
