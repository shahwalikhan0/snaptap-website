"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { PlanCard } from "@/app/app/components/plans/PlanCard";
import { Badge, ButtonLink, Skeleton } from "@/app/app/components/ui";
import { SectionHeading, pageContainer } from "@/app/app/components/marketing/SectionHeading";
import type { PlanType } from "@/app/app/types/plan";
import { fetchPlans } from "@/app/app/pricing/services/pricingApi";
import { PricesFor } from "@/app/app/components/plans/PricesFor";
import { useVisitorCountry } from "@/app/hooks/useCountries";
import { useFormat } from "@/app/hooks/useFormat";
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
  const t = useTranslations("product.pricing");
  const fmt = useFormat();
  const [plans, setPlans] = useState<PlanType[] | null>(null);
  const [failed, setFailed] = useState(false);
  // The product page is for visitors; it prices for the same country the
  // pricing page and signup use (shared cookie), so the numbers agree.
  const visitor = useVisitorCountry();

  useEffect(() => {
    if (visitor.loading) return;
    let cancelled = false;
    fetchPlans(visitor.country)
      .then((p) => !cancelled && setPlans(p))
      .catch((err: unknown) => {
        console.error("Failed to load plans for the pricing overview:", err);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [visitor.country, visitor.loading]);

  return (
    <section id="pricing" className="scroll-mt-24 border-y border-surface-line bg-surface-inset py-20 sm:py-24">
      <div className={pageContainer}>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")}>
          {t("intro")}
        </SectionHeading>

        {!failed && (
          <div className="mt-8">
            <PricesFor
              country={visitor.country}
              onChange={visitor.setCountry}
              currency={plans?.[0]?.currency}
            />
          </div>
        )}

        {!failed && (
          <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-3">
            {plans === null
              ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-44 rounded-card" />)
              : plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    badge={plan.id === POPULAR_PLAN_ID ? <Badge tone="info">{t("popular")}</Badge> : undefined}
                    className={plan.id === POPULAR_PLAN_ID ? "border-brand" : undefined}
                  />
                ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-sm text-content-muted">
            {t("custom", { min: fmt.number(CUSTOM_MIN_PRODUCTS) })}
          </p>
          <ButtonLink href="/app/pricing" variant="secondary" className="mt-5">
            {t("seeFull")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
