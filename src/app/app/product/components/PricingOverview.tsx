"use client";

import { useEffect, useState } from "react";

import { PlanCard } from "@/app/app/components/plans/PlanCard";
import { Badge, ButtonLink, Skeleton } from "@/app/app/components/ui";
import { SectionHeading, pageContainer } from "@/app/app/components/marketing/SectionHeading";
import type { PlanType } from "@/app/app/types/plan";
import { fetchPlans } from "@/app/app/pricing/services/pricingApi";
import { CUSTOM_MIN_PRODUCTS } from "@/app/app/pricing/components/CustomPlanSizer";

/** Kept in step with the pricing page, which marks the same plan. */
const POPULAR_PLAN_ID = 2;

/**
 * The pricing teaser on the product page: the real plans, from the API, on
 * the same card the pricing page and checkout use.
 *
 * This used to be a hardcoded list — "Starter / Growth / Enterprise" with
 * perks of its own — that matched neither the plans' real names nor what
 * they include (it promised "Unlimited AR products" on an 80-product plan).
 * Prices and limits are data on the server; a page that types them in goes
 * stale the first time a row changes.
 *
 * If the plans can't be loaded the cards are left out and the link to the
 * full pricing page stays: a teaser is not worth an error message.
 */
export function PricingOverview() {
  const [plans, setPlans] = useState<PlanType[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPlans()
      .then((p) => !cancelled && setPlans(p))
      .catch((err: unknown) => {
        console.error("Failed to load plans for the pricing overview:", err);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="pricing" className="scroll-mt-24 border-y border-surface-line bg-surface-inset py-20 sm:py-24">
      <div className={pageContainer}>
        <SectionHeading eyebrow="Pricing" title="Pay for the products you list and the views they get.">
          Each plan sets how many products you can keep live and includes a
          monthly allowance of AR views; views beyond it are billed per view.
          Every plan starts with a 7-day free trial, no card required.
        </SectionHeading>

        {!failed && (
          <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-3">
            {plans === null
              ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-44 rounded-card" />)
              : plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    badge={plan.id === POPULAR_PLAN_ID ? <Badge tone="info">Most popular</Badge> : undefined}
                    className={plan.id === POPULAR_PLAN_ID ? "border-brand" : undefined}
                  />
                ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-sm text-content-muted">
            Need more? The Custom plan lets you set your own product limit ({CUSTOM_MIN_PRODUCTS}+).
          </p>
          <ButtonLink href="/app/pricing" variant="secondary" className="mt-5">
            See full pricing
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
