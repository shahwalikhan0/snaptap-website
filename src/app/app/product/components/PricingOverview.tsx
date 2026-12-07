"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { PlanCard } from "@/app/app/components/plans/PlanCard";
import { Badge, Skeleton } from "@/app/app/components/ui";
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
    <section className="bg-surface-inset px-4 py-16 sm:px-6 sm:py-24 md:px-12">
      <div className="mx-auto max-w-5xl text-center">
        <span className="mb-3 inline-block text-sm font-bold uppercase tracking-widest text-brand-text">
          Pricing at a glance
        </span>
        <h2 className="mb-4 text-heading font-extrabold text-content">
          Plans that grow with you
        </h2>
        <p className="mx-auto mb-12 max-w-2xl text-base text-content-muted sm:text-lg">
          Each plan sets how many products you can list and includes a monthly
          allowance of AR views. Views beyond it are billed per view, so you
          pay for what your customers actually use.
        </p>

        {!failed && (
          <div className="mb-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
            {plans === null
              ? Array.from({ length: 3 }, (_, i) => (
                  <Skeleton key={i} className="h-44 rounded-brand" />
                ))
              : plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    badge={
                      plan.id === POPULAR_PLAN_ID ? (
                        <Badge tone="info">Most popular</Badge>
                      ) : undefined
                    }
                    className={plan.id === POPULAR_PLAN_ID ? "border-brand" : undefined}
                  />
                ))}
          </div>
        )}

        <p className="mb-6 text-sm text-content-muted">
          Need more? The <strong>Custom plan</strong> lets you set your own
          product limit ({CUSTOM_MIN_PRODUCTS}+).
        </p>
        <Link
          href="/app/pricing"
          className="inline-flex rounded-full bg-brand px-10 py-3.5 font-bold text-content-on-brand transition-colors hover:bg-brand-hover"
        >
          See full pricing details
        </Link>
      </div>
    </section>
  );
}
