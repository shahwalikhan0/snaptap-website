"use client";

import React from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";
import { Button } from "@/app/app/components/ui";
import type { SubscriptionState } from "../services/subscriptionApi";

interface Props {
  subscription: SubscriptionState;
  onAction?: () => void;
}

type Tone = "info" | "warn" | "danger";

const TONES: Record<Tone, { wrap: string; icon: string; title: string; body: string; btn: string }> = {
  info: {
    wrap: "bg-sky-50 border-sky-200",
    icon: "text-sky-600",
    title: "text-sky-900",
    body: "text-sky-800",
    btn: "bg-sky-600 hover:bg-sky-700",
  },
  // Amber is semantic here, not decoration — it is a billing warning.
  warn: {
    wrap: "bg-warning-subtle border-warning-line",
    icon: "text-warning-text",
    title: "text-warning-text",
    body: "text-warning-text",
    btn: "bg-warning hover:bg-warning",
  },
  danger: {
    wrap: "bg-danger-subtle border-danger-line",
    icon: "text-danger-text",
    title: "text-danger-text",
    body: "text-danger-text",
    btn: "bg-danger hover:bg-danger",
  },
};

/**
 * One banner that speaks for every billing state.
 *
 * The wording matters more than it looks: these are read by someone who may be
 * about to lose their products, so each one names what has happened, what it
 * means for their customers, and the single next action.
 */
export default function SubscriptionStatusBanner({ subscription, onAction }: Props) {
  const {
    status,
    trial_days_left: daysLeft,
    cancel_at_period_end: cancelling,
    period_end: periodEnd,
    pending_plan: pendingPlan,
  } = subscription;

  const tr = useTranslations("billing.banner");
  const fmt = useFormat();
  const endDate = periodEnd ? fmt.date(periodEnd) : null;

  let tone: Tone = "info";
  let icon = "mdi:information-outline";
  let title = "";
  let body = "";
  let cta: string | null = null;

  if (status === "trialing") {
    const d = daysLeft ?? 0;
    // Nudge harder as the window closes — a trial that ends silently is a
    // customer who finds out by losing their AR viewer.
    tone = d <= 2 ? "warn" : "info";
    icon = "mdi:clock-outline";
    title = d === 0 ? tr("trialEndsToday") : tr("trialDaysLeft", { count: d, n: fmt.number(d) });
    body = tr("trialBody");
    cta = tr("choosePlan");
  } else if (status === "trial_expired") {
    tone = "danger";
    icon = "mdi:alert-circle-outline";
    title = tr("trialEndedTitle");
    body = tr("trialEndedBody");
    cta = tr("choosePlan");
  } else if (status === "pending_activation") {
    tone = "danger";
    icon = "mdi:credit-card-off-outline";
    title = tr("declinedTitle");
    body = tr("declinedBody");
    cta = tr("updateCard");
  } else if (status === "delinquent") {
    tone = "danger";
    icon = "mdi:alert-circle-outline";
    title = tr("suspendedTitle");
    body = tr("suspendedBody");
    cta = tr("updateCard");
  } else if (status === "past_due") {
    tone = "warn";
    icon = "mdi:refresh";
    title = tr("pastDueTitle");
    body = tr("pastDueBody");
    cta = tr("updateCard");
  } else if (status === "no_payment_method") {
    tone = "warn";
    icon = "mdi:credit-card-outline";
    title = tr("noCardTitle");
    body = tr("noCardBody");
    cta = tr("addCard");
  } else if (cancelling) {
    tone = "warn";
    icon = "mdi:calendar-remove-outline";
    title = tr("cancellingTitle");
    body = endDate ? tr("cancellingBody", { date: endDate }) : tr("cancellingBodyNoDate");
  } else if (pendingPlan) {
    tone = "info";
    icon = "mdi:calendar-arrow-right";
    title = tr("switchingTitle", { plan: pendingPlan.name, date: endDate ?? "" });
    body = tr("switchingBody");
  } else {
    return null;
  }

  const t = TONES[tone];

  return (
    <div
      className={`${t.wrap} border rounded-brand p-5 flex flex-col sm:flex-row sm:items-center gap-4`}
    >
      <Icon icon={icon} width={22} className={`${t.icon} shrink-0`} />
      <div className="flex-1">
        <p className={`font-semibold ${t.title}`}>{title}</p>
        <p className={`text-sm mt-0.5 ${t.body}`}>{body}</p>
      </div>
      {cta && onAction && (
        <Button size="sm" onClick={onAction} className={`shrink-0 ${t.btn} shadow-none`}>
          {cta}
        </Button>
      )}
    </div>
  );
}
