"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { usePalette } from "@/app/hooks/ThemeProvider";
import type { ViewsAnalytics, ViewsPoint } from "../types";
import { useFormatLocale } from "@/app/hooks/useFormatLocale";
import { formatBucket, formatCount } from "../utils";

/**
 * Four even steps of a round size (1, 2, 2.5 or 5 × 10ⁿ) that clear the
 * data's peak — 0/25/50/75/100, not 0/1500/3000/4500/5000 with a short last
 * step, or a top tick of 223.
 */
function niceTicks(peak: number): number[] {
  const raw = Math.max(peak, 4) / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * pow >= raw) ?? 10) * pow;
  return [0, 1, 2, 3, 4].map((i) => i * step);
}

function ChartTooltip({
  active,
  payload,
  unit,
}: {
  active?: boolean;
  payload?: { payload: ViewsPoint }[];
  unit: "day" | "month";
}) {
  const t = useTranslations("insights.chart");
  const locale = useFormatLocale();
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="min-w-40 rounded-control border border-surface-line bg-surface-card px-3 py-2 shadow-popover">
      <p className="mb-1.5 text-xs font-medium text-content-muted">{formatBucket(p.date, unit, locale, true)}</p>
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="flex items-center gap-1.5 text-content-muted">
          <span className="size-2 rounded-full bg-brand" />
          {t("views")}
        </span>
        <span className="font-semibold tabular-nums text-content">{formatCount(p.views, locale)}</span>
      </div>
      <div className="mt-0.5 flex items-center justify-between gap-4 text-sm">
        <span className="flex items-center gap-1.5 text-content-subtle">
          <span className="h-0.5 w-2 rounded-full bg-content-subtle" />
          {t("previous")}
        </span>
        <span className="tabular-nums text-content-muted">{formatCount(p.previous, locale)}</span>
      </div>
    </div>
  );
}

/**
 * AR views over the chosen range, with the period before drawn underneath
 * as a dashed line — the comparison Stripe and Shopify draw, so "is this
 * good?" is answered on the chart instead of by memory.
 */
export function ViewsChart({ data }: { data: ViewsAnalytics }) {
  const palette = usePalette();
  const t = useTranslations("insights");
  const locale = useFormatLocale();
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  const empty = data.total === 0 && data.previous_total === 0;
  const ticks = niceTicks(Math.max(...data.series.map((p) => Math.max(p.views, p.previous))));

  return (
    <section className="rounded-card border border-surface-line bg-surface-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-content">{t("kpi.arViews")}</h2>
          <p className="mt-0.5 text-sm text-content-muted">
            {t("chart.subtitle", { range: t(`range.${data.range}.long`) })}
          </p>
        </div>
        {!empty && (
          <div className="flex items-center gap-4 text-xs text-content-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-brand" />
              {t("chart.thisPeriod")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 border-t-2 border-dashed border-content-subtle" />
              {t("chart.previousPeriod")}
            </span>
          </div>
        )}
      </div>

      <div className="relative mt-5 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="views-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.brand} stopOpacity={0.2} />
                <stop offset="100%" stopColor={palette.brand} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={palette.line} vertical={false} />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              // Thinned by the space available, so 90 days on a phone isn't a
              // wall of dates; first and last always show.
              interval="preserveStartEnd"
              minTickGap={28}
              tickFormatter={(d: string) => formatBucket(d, data.unit, locale)}
              tick={{ fill: palette.contentSubtle, fontSize: 12 }}
              dy={8}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              width={40}
              ticks={ticks}
              domain={[0, ticks[ticks.length - 1]]}
              tickFormatter={(v: number) => compact.format(v)}
              tick={{ fill: palette.contentSubtle, fontSize: 12 }}
            />
            {!empty && (
              <Tooltip
                content={<ChartTooltip unit={data.unit} />}
                cursor={{ stroke: palette.lineStrong, strokeWidth: 1 }}
              />
            )}
            <Line
              type="monotone"
              dataKey="previous"
              stroke={palette.contentSubtle}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="views"
              stroke={palette.brand}
              strokeWidth={2}
              fill="url(#views-fill)"
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: palette.card, fill: palette.brand }}
            />
          </AreaChart>
        </ResponsiveContainer>

        {empty && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="max-w-xs rounded-card border border-surface-line bg-surface-card/90 px-5 py-4 text-center backdrop-blur-sm">
              <Icon icon="solar:eye-scan-linear" width={24} className="mx-auto text-content-subtle" />
              <p className="mt-2 text-sm font-semibold text-content">{t("chart.emptyTitle")}</p>
              <p className="mt-1 text-sm text-content-muted">{t("chart.emptyBody")}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
