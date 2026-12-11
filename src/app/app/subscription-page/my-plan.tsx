"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Progress } from "antd";
import { useTranslations } from "next-intl";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { Icon } from "@iconify/react";
import { useMoney } from "@/app/hooks/useMoney";
import { useFormat } from "@/app/hooks/useFormat";
import { usePalette } from "@/app/hooks/ThemeProvider";
import { Badge, Card } from "@/app/app/components/ui";
import { PlanType } from "../types/plan";
import { fetchAllPlans } from "../pricing/services/pricingApi";
import { fetchSubscription, type SubscriptionState } from "./services/subscriptionApi";
import { fetchPaymentMethod } from "./services/paymentApi";
import SubscriptionStatusBanner from "./components/SubscriptionStatusBanner";
import SubscribeCheckout from "./components/SubscribeCheckout";

interface MyPlanProps {
  onNavigate?: (page: string) => void;
}

/** Statuses where the brand has no paid period and needs to start one. */
const NEEDS_SUBSCRIPTION = ["trialing", "trial_expired", "pending_activation", "trial"];

/** Statuses with a label in `billing.myPlan.status`. */
const KNOWN_STATUSES = [
  "trial",
  "trialing",
  "trial_expired",
  "pending_activation",
  "active",
  "past_due",
  "delinquent",
  "no_payment_method",
];

export default function MyPlan({ onNavigate }: MyPlanProps) {
  const money = useMoney();
  const fmt = useFormat();
  const t = useTranslations("billing.myPlan");
  const palette = usePalette();
  const { Brand } = useAdmin();
  const [sub, setSub] = useState<SubscriptionState | null>(null);
  const [plans, setPlans] = useState<PlanType[]>([]);
  const [hasCard, setHasCard] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, p, card] = await Promise.all([
        fetchSubscription(),
        fetchAllPlans().catch(() => [] as PlanType[]),
        fetchPaymentMethod().catch(() => null),
      ]);
      setSub(s);
      setPlans(p);
      setHasCard(Boolean(card && card.status === "active"));
    } catch (err: unknown) {
      console.log("Failed to load subscription", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <div className="text-content-subtle p-6">{t("loading")}</div>;
  }

  if (!Brand || !sub) {
    return (
      <div className="bg-danger-subtle p-6 rounded-brand border border-danger-line flex items-center gap-4 text-danger-text">
        <Icon icon="mdi:alert-circle-outline" width={24} />
        <p className="font-semibold">
          {t("notFound")}
        </p>
      </div>
    );
  }

  const needsSubscription = NEEDS_SUBSCRIPTION.includes(sub.status);
  const inventoryUsed = sub.products_used;
  const inventoryPct =
    sub.total_scans > 0 ? Math.round((inventoryUsed / sub.total_scans) * 100) : 0;

  // Views are a monthly budget; inventory is a standing capacity. They behave
  // oppositely and are shown separately so nobody reads one as the other.
  const viewPct =
    sub.views_included > 0
      ? Math.min(100, Math.round((sub.views_this_month / sub.views_included) * 100))
      : 0;
  const overAllowance = sub.views_billable > 0;
  // A scheduled price change that starts at the coming renewal changes what
  // that renewal charges (services/billing/priceChanges on the server).
  const priceChange = sub.price_change ?? null;
  const renewalBase =
    priceChange?.amount != null && priceChange.applies_on === sub.next_charge_on
      ? priceChange.amount
      : sub.base_amount_paid;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-title font-semibold text-content">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm text-content-muted">{t("subtitle")}</p>
      </div>

      <SubscriptionStatusBanner
        subscription={sub}
        onAction={() =>
          needsSubscription ? setShowCheckout(true) : onNavigate?.("billing-history")
        }
      />

      {priceChange && (
        <div className="rounded-brand border border-warning-line bg-warning-subtle p-4 text-sm text-warning-text">
          <p className="font-medium">
            {priceChange.increase ? t("priceChange.titleUp") : t("priceChange.titleDown")}
          </p>
          <p className="mt-1">
            {priceChange.applies_on && priceChange.amount != null && priceChange.current_amount != null
              ? t(sub.interval === "annual" ? "priceChange.subscribedYear" : "priceChange.subscribedMonth", {
                  date: fmt.date(priceChange.applies_on),
                  from: money.currency(priceChange.current_amount, priceChange.currency),
                  to: money.currency(priceChange.amount, priceChange.currency),
                })
              : t("priceChange.notSubscribed", {
                  currency: money.name(priceChange.currency),
                  date: fmt.date(priceChange.effective_on),
                })}
          </p>
          {priceChange.applies_on && (
            <p className="mt-1 opacity-80">{t("priceChange.untilThen")}</p>
          )}
        </div>
      )}

      {(showCheckout || (needsSubscription && sub.status !== "trialing")) &&
        plans.length > 0 && (
          <SubscribeCheckout
            plans={plans}
            subscription={sub}
            hasCard={hasCard}
            onSubscribed={() => {
              setShowCheckout(false);
              void load();
            }}
          />
        )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Plan + next charge */}
        <Card variant="elevated" padding="none" className="md:col-span-2 overflow-hidden">
          <div className="bg-brand p-6 sm:p-8 text-content-on-brand">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
              <div>
                <span className="inline-flex items-center rounded-full bg-surface-card/15 px-2.5 py-0.5 text-xs font-semibold mb-3">
                  {sub.status === "trialing"
                    ? t("freeTrial")
                    : needsSubscription
                      ? t("noActivePlan")
                      : sub.interval === "annual"
                        ? t("annualPlan")
                        : t("monthlyPlan")}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold">
                  {sub.plan || Brand.package_name || "—"}
                </h2>
              </div>
              <div className="sm:text-end">
                {/* Under prepaid the plan fee for THIS period is already paid.
                    Presenting it as an amount due is how the old estimate
                    double-counted it — once when charged, again every time
                    this screen was opened. */}
                <p className="text-sm text-content-on-brand/70">
                  {needsSubscription ? t("nothingDue") : t("nextCharge")}
                </p>
                <p className="text-2xl sm:text-3xl font-bold mt-0.5">
                  {needsSubscription
                    ? "—"
                    : // A pending currency switch means the next charge is in
                      // another currency at another price, so no amount from
                      // this period's currency is shown for it.
                      sub.next_currency
                      ? sub.next_currency
                      : money.currency(renewalBase + sub.usage_accrued, sub.currency)}
                </p>
                {!needsSubscription && sub.next_currency && (
                  <p className="text-xs text-content-on-brand/60 mt-1">
                    {sub.next_currency_from
                      ? t("billedInFromDate", {
                          currency: money.name(sub.next_currency),
                          date: fmt.date(sub.next_currency_from),
                        })
                      : t("billedInFromRenewal", { currency: money.name(sub.next_currency) })}
                  </p>
                )}
                {!needsSubscription && !sub.next_currency && sub.next_charge_on && (
                  <p className="text-xs text-content-on-brand/60 mt-1">
                    {t("onDate", { date: fmt.date(sub.next_charge_on) })}
                  </p>
                )}
              </div>
            </div>
          </div>

          <dl className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <dt className="text-sm text-content-muted mb-1.5">{t("statusLabel")}</dt>
              <dd>
                <Badge
                  tone={
                    sub.status === "active" || sub.status === "trialing"
                      ? "success"
                      : "neutral"
                  }
                >
                  {KNOWN_STATUSES.includes(sub.status)
                    ? t(`status.${sub.status}`)
                    : sub.status.replace(/_/g, " ")}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-content-muted mb-1.5">
                {sub.status === "trialing" ? t("trialEnds") : t("currentPeriod")}
              </dt>
              <dd className="font-semibold text-content">
                {sub.status === "trialing"
                  ? sub.trial_ends_at
                    ? fmt.date(sub.trial_ends_at)
                    : "—"
                  : sub.period_start && sub.period_end
                    ? `${fmt.dayMonth(sub.period_start)} – ${fmt.date(sub.period_end)}`
                    : "—"}
              </dd>
            </div>
            {!needsSubscription && (
              <div className="sm:col-span-2 text-sm text-content-muted border-t border-surface-line pt-4">
                {t.rich("feePaid", {
                  amount: money.currency(sub.base_amount_paid, sub.currency),
                  b: (chunks) => <span className="font-semibold text-content">{chunks}</span>,
                })}{" "}
                {overAllowance
                  ? t.rich("overAllowance", {
                      n: fmt.number(sub.views_billable),
                      amount: money.currency(sub.usage_accrued, sub.currency),
                      b: (chunks) => <span className="font-semibold text-content">{chunks}</span>,
                    })
                  : t("withinAllowance")}
              </div>
            )}
          </dl>
        </Card>

        {/* Usage */}
        <div className="space-y-6">
          <Card variant="elevated">
            <div className="flex items-baseline justify-between mb-3">
              <span className="font-semibold text-content">{t("viewsThisMonth")}</span>
              <span className="text-sm font-semibold text-content tabular-nums">
                {fmt.number(sub.views_this_month)}
                <span className="text-content-subtle">
                  {" "}
                  / {fmt.number(sub.views_included)}
                </span>
              </span>
            </div>
            <Progress
              percent={viewPct}
              showInfo={false}
              strokeColor={overAllowance ? palette.warning : palette.brand}
              trailColor={palette.line}
              strokeWidth={8}
              className="mb-1"
            />
            <p className="text-sm text-content-subtle">
              {overAllowance
                ? t("overBilled", { n: fmt.number(sub.views_billable) })
                : sub.period_end
                  ? t("resetsOn", { date: fmt.dayMonth(sub.period_end) })
                  : t("resetsOnRenewal")}
            </p>
          </Card>

          <Card variant="elevated">
            <div className="flex items-baseline justify-between mb-3">
              <span className="font-semibold text-content">{t("productSlots")}</span>
              <span className="text-sm font-semibold text-content tabular-nums">
                {fmt.number(inventoryUsed)}
                <span className="text-content-subtle"> / {fmt.number(sub.total_scans)}</span>
              </span>
            </div>
            <Progress
              percent={inventoryPct}
              showInfo={false}
              strokeColor={palette.brand}
              trailColor={palette.line}
              strokeWidth={8}
              className="mb-1"
            />
            {/* Deliberately not "resets" — deleting a product returns its slot
                immediately, and slots never refresh with the month. */}
            <p className="text-sm text-content-subtle">
              {t("freeSlot")}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
