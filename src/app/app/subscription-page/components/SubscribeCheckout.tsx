"use client";

import React, { useState } from "react";
import { toast } from "@/app/utils/toast";
import { Button, Card, SegmentedControl } from "@/app/app/components/ui";
import { useMoney } from "@/app/hooks/useMoney";
import { useFormat } from "@/app/hooks/useFormat";
import { useTranslations } from "next-intl";
import { PlanType } from "../../types/plan";
import { PlanCard } from "@/app/app/components/plans/PlanCard";
import { subscribe } from "../services/subscriptionApi";
import { createSetupSession } from "../services/paymentApi";
import type { SubscriptionState } from "../services/subscriptionApi";

interface Props {
  plans: PlanType[];
  subscription: SubscriptionState;
  hasCard: boolean;
  onSubscribed: () => void;
}

/**
 * Turning a trial into a paid subscription.
 *
 * This is the only route out of a trial, so it has to be legible about two
 * things the brand cannot otherwise know: that they are charged *now* rather
 * than at the end of the month, and what the money buys.
 */
export default function SubscribeCheckout({
  plans,
  subscription,
  hasCard,
  onSubscribed,
}: Props) {
  const [planId, setPlanId] = useState<number>(subscription.plan_id ?? plans[0]?.id ?? 1);
  const [interval, setInterval] = useState<"monthly" | "annual">("monthly");
  const [busy, setBusy] = useState(false);
  const money = useMoney();
  const fmt = useFormat();
  const t = useTranslations("billing.checkout");

  const selected = plans.find((p) => p.id === planId);
  const price = selected
    ? interval === "annual"
      ? Number(selected.yearly_price)
      : Number(selected.monthly_price)
    : 0;

  // Only worth showing when it is actually a saving. yearly_price is a list
  // price in its own right, not 12x monthly, so this can legitimately be zero
  // — and claiming a discount that is not there would be worse than silence.
  const annualSaving = selected
    ? Number(selected.monthly_price) * 12 - Number(selected.yearly_price)
    : 0;

  const addCard = async () => {
    setBusy(true);
    try {
      const url = await createSetupSession();
      if (!url) throw new Error("no checkout url");
      window.location.href = url;
    } catch {
      toast.error(t("setupFailed"));
      setBusy(false);
    }
  };

  const confirm = async () => {
    if (!selected) return;
    setBusy(true);
    const { data, error } = await subscribe({
      packageId: selected.id,
      totalScans: selected.is_custom ? selected.scans : undefined,
      interval,
    });
    setBusy(false);

    if (error) {
      // A missing card and a refused card need different next actions —
      // sending someone back to re-enter the card that just declined is the
      // one thing guaranteed not to work.
      if (error.needsCard) {
        toast.info(t("needCard"));
        return;
      }
      toast.error(error.message);
      return;
    }

    toast.success(
      t("subscribed", {
        plan: data?.plan ?? "",
        amount: money.currency(data?.amount ?? 0, data?.currency ?? selected?.currency),
        date: fmt.date(data?.period_end) || (data?.period_end ?? ""),
      }),
    );
    onSubscribed();
  };

  return (
    <Card variant="elevated" padding="lg" className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-content">{t("title")}</h2>
        <p className="text-sm text-content-muted mt-1">{t("subtitle")}</p>
      </div>

      {/* Billing interval */}
      <SegmentedControl
        kind="options"
        ariaLabel={t("interval")}
        value={interval}
        onChange={setInterval}
        items={[
          { id: "monthly", label: t("monthly") },
          {
            id: "annual",
            label: t("annual"),
            suffix:
              annualSaving > 0 ? (
                <span className="text-xs text-success-text">
                  {t("save", { amount: money.currency(annualSaving, selected?.currency) })}
                </span>
              ) : undefined,
          },
        ]}
      />

      {/* Plans */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {plans.map((p) => (
          <PlanCard
            key={p.id}
            plan={p}
            interval={interval}
            selected={p.id === planId}
            onSelect={() => setPlanId(p.id)}
          />
        ))}
      </div>

      {/* Confirm */}
      <div className="border-t border-surface-line pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-content-muted">{t("dueToday")}</p>
          <p className="text-2xl font-bold text-content">{money.currency(price, selected?.currency)}</p>
          <p className="text-xs text-content-subtle mt-0.5">
            {interval === "annual"
              ? t("coversYear")
              : t("coversMonth")}
          </p>
        </div>

        {hasCard ? (
          <Button onClick={confirm} loading={busy} disabled={!selected}>
            {t("subscribePay", { amount: money.currency(price, selected?.currency) })}
          </Button>
        ) : (
          <div className="text-end">
            <Button onClick={addCard} loading={busy}>
              {t("addCard")}
            </Button>
            <p className="text-xs text-content-subtle mt-2">{t("noCardHint")}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
