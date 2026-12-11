"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Badge } from "@/app/app/components/ui";
import { cn } from "@/app/utils/cn";
import { useMoney } from "@/app/hooks/useMoney";
import { useFormat } from "@/app/hooks/useFormat";
import type { SubscriptionState } from "../services/insightsApi";

type Tone = "neutral" | "info" | "success" | "warning" | "danger";

/** Labels live in `insights.plan.status.<status>`. */
const STATUS: Record<SubscriptionState["status"], Tone> = {
  trial: "info",
  trialing: "info",
  trial_expired: "warning",
  active: "success",
  past_due: "warning",
  delinquent: "danger",
  no_payment_method: "warning",
  pending_activation: "neutral",
};

function Meter({
  label,
  used,
  limit,
  note,
}: {
  label: string;
  used: number;
  /** 0 or less: no limit to measure against — show the count alone. */
  limit: number;
  note?: string;
}) {
  const { number } = useFormat();
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  const high = limit > 0 && used / limit >= 0.9;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-content-muted">{label}</span>
        <span className="tabular-nums">
          <span className="font-semibold text-content">{number(used)}</span>
          {limit > 0 && <span className="text-content-subtle"> / {number(limit)}</span>}
        </span>
      </div>
      {limit > 0 && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-inset">
          <div
            className={cn("h-full rounded-full transition-[width] duration-500", high ? "bg-warning" : "bg-brand")}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
      {note && <p className="mt-1.5 text-xs text-content-subtle">{note}</p>}
    </div>
  );
}

/**
 * The plan and this billing period's usage, read from the same endpoint
 * Billing & Plan uses. It replaces a profile card (the account's name and
 * email, which belong to Manage Profile) and a balance assembled on the
 * client from three requests.
 */
export function PlanUsageCard({
  sub,
  productCount,
}: {
  sub: SubscriptionState | null;
  /** Counted from the product rows; preferred over the server's stored
   *  counter, which can drift. Falls back to `sub.products_used`. */
  productCount: number | null;
}) {
  const money = useMoney();
  const fmt = useFormat();
  const t = useTranslations("insights.plan");
  if (!sub) {
    return (
      <section className="rounded-card border border-surface-line bg-surface-card p-5">
        <h2 className="font-semibold text-content">{t("title")}</h2>
        <p className="mt-2 text-sm text-content-muted">{t("loadFailed")}</p>
        <Link href="/app/subscription-page" className="mt-3 inline-block text-sm font-medium text-brand-text hover:underline">
          {t("openBilling")}
        </Link>
      </section>
    );
  }

  const known = sub.status in STATUS;
  const status = {
    label: known ? t(`status.${sub.status}`) : sub.status,
    tone: known ? STATUS[sub.status] : ("neutral" as Tone),
  };
  const trial = sub.status === "trialing" || sub.status === "trial";
  const nextDate = fmt.date(sub.next_charge_on) || null;
  const ends = fmt.date(sub.trial_ends_at ?? sub.period_end) || null;

  return (
    <section className="flex flex-col rounded-card border border-surface-line bg-surface-card">
      <div className="px-5 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-content-muted">{t("title")}</p>
            <h2 className="mt-0.5 truncate text-lg font-semibold text-content">{sub.plan ?? t("noPlan")}</h2>
          </div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        {trial && sub.trial_days_left !== null && (
          <p className="mt-1 text-sm text-content-muted">
            {t("trialDaysLeft", { count: sub.trial_days_left, n: fmt.number(sub.trial_days_left) })}
          </p>
        )}
      </div>

      <div className="space-y-5 px-5 py-5">
        <Meter
          label={t("viewsThisMonth")}
          used={sub.views_this_month}
          limit={sub.views_included}
          note={
            sub.views_billable > 0
              ? t("overIncluded", {
                  n: fmt.number(sub.views_billable),
                  amount: money.currency(sub.usage_accrued, sub.currency),
                })
              : sub.views_included > 0
                ? t("included")
                : undefined
          }
        />
        <Meter label={t("products")} used={productCount ?? sub.products_used} limit={sub.total_scans} />
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-surface-line bg-surface-inset px-5 py-3 text-sm">
        <span className="text-content-muted">
          {sub.cancel_at_period_end
            ? ends
              ? t("ends", { date: ends })
              : t("wontRenew")
            : nextDate
              ? t("nextCharge", { date: nextDate })
              : trial && ends
                ? t("trialEnds", { date: ends })
                : " "}
        </span>
        <Link href="/app/subscription-page" className="font-medium text-brand-text hover:underline">
          {t("billingLink")}
        </Link>
      </div>
    </section>
  );
}
