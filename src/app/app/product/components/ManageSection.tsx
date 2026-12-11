import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { Badge } from "../../components/ui";
import { FeatureSplit } from "./FeatureSplit";

/**
 * A sketch of the inventory, built from the same Badge the real one uses
 * ("Live" / "Inactive"). The view bars carry no numbers on purpose: a
 * made-up figure on a product page reads as a claim.
 */
const ROWS = [
  { key: "chair", category: "furniture", live: true, views: 0.86 },
  { key: "lamp", category: "lighting", live: true, views: 0.58 },
  { key: "sideTable", category: "furniture", live: true, views: 0.34 },
  { key: "vase", category: "decor", live: false, views: 0 },
] as const;

function DashboardSketch() {
  const t = useTranslations("product.manage.sketch");
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-card border border-surface-line bg-surface-inset p-4 sm:p-6"
    >
      <div className="pointer-events-none absolute -bottom-24 -end-24 size-72 rounded-full bg-brand/10 blur-3xl" />
      <div className="relative rounded-card border border-surface-line bg-surface-card shadow-card">
        <div className="flex items-center justify-between border-b border-surface-line px-4 py-3">
          <span className="text-sm font-semibold text-content">{t("inventory")}</span>
          <span className="flex items-center gap-1.5 text-xs text-content-subtle">
            <Icon icon="solar:chart-2-linear" width={14} />
            {t("views")}
          </span>
        </div>
        <ul className="divide-y divide-surface-line">
          {ROWS.map((r) => (
            <li key={r.key} className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-surface-inset text-content-subtle">
                <Icon icon="solar:box-minimalistic-linear" width={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-content">{t(`rows.${r.key}`)}</span>
                <span className="block text-xs text-content-subtle">{t(`categories.${r.category}`)}</span>
              </span>
              <span className="hidden w-24 sm:block">
                <span className="block h-1.5 overflow-hidden rounded-full bg-surface-inset">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${r.views * 100}%` }} />
                </span>
              </span>
              <Badge tone={r.live ? "success" : "neutral"}>{r.live ? t("live") : t("inactive")}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ManageSection() {
  const t = useTranslations("product.manage");
  return (
    <FeatureSplit
      id="manage"
      reverse
      className="border-y border-surface-line bg-surface-inset/50"
      eyebrow={t("eyebrow")}
      title={t("title")}
      intro={t("intro")}
      points={[
        {
          icon: "solar:box-minimalistic-linear",
          title: t("points.inventory.title"),
          text: t("points.inventory.text"),
        },
        {
          icon: "solar:eye-closed-linear",
          title: t("points.live.title"),
          text: t("points.live.text"),
        },
        {
          icon: "solar:chart-2-linear",
          title: t("points.insights.title"),
          text: t("points.insights.text"),
        },
      ]}
      visual={<DashboardSketch />}
    />
  );
}
