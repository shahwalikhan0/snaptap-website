"use client";

import type { ReactNode } from "react";
import { Icon } from "@iconify/react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { useTranslations } from "next-intl";

import { cn } from "@/app/utils/cn";
import { usePalette } from "@/app/hooks/ThemeProvider";
import type { BrandCounts, ViewsAnalytics } from "../types";
import { useFormatLocale } from "@/app/hooks/useFormatLocale";
import { delta, formatCount, formatPct, type Delta } from "../utils";

export function DeltaChip({ value, className }: { value: Delta | null; className?: string }) {
  const t = useTranslations("insights.delta");
  const locale = useFormatLocale();
  if (!value) return null;
  const text =
    value.kind === "new" ? t("new") : value.kind === "flat" ? t("flat") : formatPct(value.pct ?? 0, locale);
  const tone =
    value.direction === "up"
      ? "bg-success-subtle text-success-text"
      : value.direction === "down"
        ? "bg-danger-subtle text-danger-text"
        : "bg-surface-inset text-content-muted";
  const icon =
    value.direction === "up"
      ? "solar:arrow-right-up-linear"
      : value.direction === "down"
        ? "solar:arrow-right-down-linear"
        : "solar:minus-linear";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums",
        tone,
        className,
      )}
    >
      <Icon icon={icon} width={13} aria-hidden className="rtl:-scale-x-100" />
      <span dir="ltr">{text}</span>
    </span>
  );
}

function Kpi({
  label,
  value,
  sub,
  change,
  children,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  change?: Delta | null;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col p-5">
      <p className="text-sm font-medium text-content-muted">{label}</p>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className="text-3xl font-semibold tracking-tight text-content tabular-nums">{value}</p>
        {change !== undefined && <DeltaChip value={change} />}
      </div>
      {sub && <p className="mt-1 text-xs text-content-subtle">{sub}</p>}
      {children}
    </div>
  );
}

/**
 * The headline numbers for the chosen range, each against the period before
 * — Shopify's and Stripe's analytics shape. One card divided into cells
 * rather than four floating cards: they are one reading, taken together.
 */
export function KpiStrip({
  data,
  counts,
}: {
  data: ViewsAnalytics;
  counts: BrandCounts | null;
}) {
  const palette = usePalette();
  const t = useTranslations("insights");
  const locale = useFormatLocale();
  const n = (v: number) => formatCount(v, locale);
  const period = t(`range.${data.range}.vsPrevious`);
  const avg = data.products_viewed ? data.total / data.products_viewed : 0;
  const prevAvg = data.previous_products_viewed
    ? data.previous_total / data.previous_products_viewed
    : 0;
  const live = counts?.active_products ?? null;
  const all = counts ? counts.active_products + counts.in_active_products : null;

  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-card border border-surface-line bg-surface-card lg:grid-cols-4 [&>*]:border-surface-line max-lg:[&>*:nth-child(-n+2)]:border-b max-lg:[&>*:nth-child(odd)]:border-e lg:[&>*:not(:last-child)]:border-e">
      <Kpi
        label={t("kpi.arViews")}
        value={n(data.total)}
        change={delta(data.total, data.previous_total)}
        sub={period}
      >
        <div className="mt-3 h-10" aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.series} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
              <defs>
                <linearGradient id="kpi-spark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={palette.brand} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={palette.brand} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="views"
                stroke={palette.brand}
                strokeWidth={1.5}
                fill="url(#kpi-spark)"
                isAnimationActive={false}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Kpi>
      <Kpi
        label={t("kpi.productsViewed")}
        value={n(data.products_viewed)}
        change={delta(data.products_viewed, data.previous_products_viewed)}
        sub={live !== null ? t("kpi.ofLive", { count: n(live) }) : period}
      />
      <Kpi
        label={t("kpi.viewsPerProduct")}
        value={
          avg
            ? avg >= 10
              ? Math.round(avg).toLocaleString(locale)
              : avg.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
            : n(0)
        }
        change={delta(Math.round(avg * 10), Math.round(prevAvg * 10))}
        sub={t("kpi.amongViewed")}
      />
      <Kpi
        label={t("kpi.liveProducts")}
        value={live === null ? "—" : n(live)}
        sub={
          all === null
            ? undefined
            : t("kpi.inactiveTotal", { inactive: n(all - (live ?? 0)), total: n(all) })
        }
      />
    </div>
  );
}
