"use client";

import Link from "next/link";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormatLocale } from "@/app/hooks/useFormatLocale";

import { ProductThumb } from "@/app/app/components/products/ProductThumb";
import type { ViewsAnalytics } from "../types";
import { delta, formatCount } from "../utils";
import { DeltaChip } from "./KpiStrip";

/**
 * The products that drew the most AR views in the range — Vercel's "top
 * pages" panel. Each bar is the product's share of all views in the period,
 * not of the leader's, so a bar reads as "this much of my traffic".
 */
export function TopProducts({ data }: { data: ViewsAnalytics }) {
  const rows = data.top_products;
  const t = useTranslations("insights");
  const locale = useFormatLocale();

  return (
    <section className="flex flex-col rounded-card border border-surface-line bg-surface-card">
      <div className="flex items-start justify-between gap-3 px-5 pt-5">
        <div>
          <h2 className="font-semibold text-content">{t("top.title")}</h2>
          <p className="mt-0.5 text-sm text-content-muted">
            {t("top.subtitle", { range: t(`range.${data.range}.long`) })}
          </p>
        </div>
        <Link
          href="/app/inventory"
          className="shrink-0 text-sm font-medium text-brand-text hover:underline"
        >
          {t("top.allProducts")}
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
          <Icon icon="solar:ranking-linear" width={24} className="text-content-subtle" />
          <p className="mt-2 text-sm font-semibold text-content">{t("top.emptyTitle")}</p>
          <p className="mt-1 max-w-xs text-sm text-content-muted">{t("top.emptyBody")}</p>
        </div>
      ) : (
        <ol className="mt-3 px-2 pb-2">
          {rows.map((p, i) => {
            const share = data.total ? (p.views / data.total) * 100 : 0;
            return (
              <li key={p.id}>
                <Link
                  href={`/app/inventory/${p.id}`}
                  className="group flex items-center gap-3 rounded-control px-3 py-2.5 transition-colors hover:bg-surface-card-hover focus-visible:bg-surface-card-hover focus-visible:outline-none"
                >
                  <span className="w-4 shrink-0 text-end text-xs font-semibold tabular-nums text-content-subtle">
                    {(i + 1).toLocaleString(locale)}
                  </span>
                  <ProductThumb src={p.image_url} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-sm font-medium text-content group-hover:text-brand-text">
                        {p.name}
                        {!p.is_active && (
                          <span className="ms-1.5 text-xs font-normal text-content-subtle">{t("top.inactive")}</span>
                        )}
                      </p>
                      <span className="flex shrink-0 items-center gap-2">
                        <DeltaChip value={delta(p.views, p.previous_views)} className="hidden sm:inline-flex" />
                        <span className="text-sm font-semibold tabular-nums text-content">
                          {formatCount(p.views, locale)}
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-inset">
                      <div
                        className="h-full rounded-full bg-brand transition-[width] duration-500"
                        style={{ width: `${Math.max(share, 2)}%` }}
                      />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
