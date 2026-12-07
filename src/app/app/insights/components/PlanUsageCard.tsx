"use client";

import Link from "next/link";

import { Badge } from "@/app/app/components/ui";
import { cn } from "@/app/utils/cn";
import { formatCurrency } from "@/app/utils/currency";
import type { SubscriptionState } from "../services/insightsApi";
import { formatCount } from "../utils";

type Tone = "neutral" | "info" | "success" | "warning" | "danger";

const STATUS: Record<SubscriptionState["status"], { label: string; tone: Tone }> = {
  trial: { label: "Free trial", tone: "info" },
  trialing: { label: "Free trial", tone: "info" },
  trial_expired: { label: "Trial ended", tone: "warning" },
  active: { label: "Active", tone: "success" },
  past_due: { label: "Payment due", tone: "warning" },
  delinquent: { label: "Suspended", tone: "danger" },
  no_payment_method: { label: "No payment method", tone: "warning" },
  pending_activation: { label: "Pending", tone: "neutral" },
};

const formatDate = (v: string | null) =>
  v ? new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : null;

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
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 0;
  const high = limit > 0 && used / limit >= 0.9;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-content-muted">{label}</span>
        <span className="tabular-nums">
          <span className="font-semibold text-content">{formatCount(used)}</span>
          {limit > 0 && <span className="text-content-subtle"> / {formatCount(limit)}</span>}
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
  if (!sub) {
    return (
      <section className="rounded-card border border-surface-line bg-surface-card p-5">
        <h2 className="font-semibold text-content">Plan & usage</h2>
        <p className="mt-2 text-sm text-content-muted">Your plan details couldn&apos;t be loaded.</p>
        <Link href="/app/subscription-page" className="mt-3 inline-block text-sm font-medium text-brand-text hover:underline">
          Open Billing & Plan
        </Link>
      </section>
    );
  }

  const status = STATUS[sub.status] ?? { label: sub.status, tone: "neutral" as Tone };
  const trial = sub.status === "trialing" || sub.status === "trial";
  const nextDate = formatDate(sub.next_charge_on);
  const ends = formatDate(sub.trial_ends_at ?? sub.period_end);

  return (
    <section className="flex flex-col rounded-card border border-surface-line bg-surface-card">
      <div className="px-5 pt-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-content-muted">Plan & usage</p>
            <h2 className="mt-0.5 truncate text-lg font-semibold text-content">{sub.plan ?? "No plan"}</h2>
          </div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        {trial && sub.trial_days_left !== null && (
          <p className="mt-1 text-sm text-content-muted">
            {sub.trial_days_left} day{sub.trial_days_left === 1 ? "" : "s"} left in your trial
          </p>
        )}
      </div>

      <div className="space-y-5 px-5 py-5">
        <Meter
          label="AR views this month"
          used={sub.views_this_month}
          limit={sub.views_included}
          note={
            sub.views_billable > 0
              ? `${formatCount(sub.views_billable)} over the included views · ${formatCurrency(sub.usage_accrued)} so far`
              : sub.views_included > 0
                ? "Included in your plan."
                : undefined
          }
        />
        <Meter label="Products" used={productCount ?? sub.products_used} limit={sub.total_scans} />
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-surface-line bg-surface-inset px-5 py-3 text-sm">
        <span className="text-content-muted">
          {sub.cancel_at_period_end
            ? ends
              ? `Ends ${ends}`
              : "Won't renew"
            : nextDate
              ? `Next charge ${nextDate}`
              : trial && ends
                ? `Trial ends ${ends}`
                : " "}
        </span>
        <Link href="/app/subscription-page" className="font-medium text-brand-text hover:underline">
          Billing & Plan
        </Link>
      </div>
    </section>
  );
}
