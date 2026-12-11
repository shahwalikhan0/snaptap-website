"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import axios from "axios";
import { useAdmin } from "../../hooks/useAdminContext";
import { toast } from "@/app/utils/toast";
import { PlanType } from "../types/plan";
import { PlanCard } from "@/app/app/components/plans/PlanCard";
import { PlanDetailsModal } from "@/app/app/components/plans/PlanDetailsModal";
import { PricesFor } from "@/app/app/components/plans/PricesFor";
import { useVisitorCountry } from "@/app/hooks/useCountries";
import { Badge, Button } from "@/app/app/components/ui";
import { usePlanFeatures } from "./constants/data";
import { CustomPlanSizer, CUSTOM_MIN_PRODUCTS } from "./components/CustomPlanSizer";
import { changePlan } from "../subscription-page/services/subscriptionApi";
import {
  fetchPlans,
  updatePlanDetail,
  fetchCustomPlanQuote,
} from "./services/pricingApi";

const POPULAR_PLAN_ID = 2;
const CUSTOM_PLAN_ID = 4;

export default function PricingComponent() {
  /* Custom Plan State — the price is quoted by the server so the formula and
     the brand's regional rate live in exactly one place. */
  const [customScans, setCustomScans] = useState(CUSTOM_MIN_PRODUCTS);
  const [details, setDetails] = useState<PlanType | null>(null);
  const [customPrice, setCustomPrice] = useState(0);
  const [customCurrency, setCustomCurrency] = useState<string | undefined>(undefined);

  const [plans, setPlans] = useState<PlanType[]>([]);
  const [loadingPlanId, setLoadingPlanId] = useState<number | null>(null);
  const router = useRouter();
  const t = useTranslations("pricing.plans");
  const locale = useLocale();
  const planFeatures = usePlanFeatures();
  const { isLoggedIn, setBrand, Brand, isInitialized } = useAdmin();
  // Signed in, the server prices for the brand itself; the visitor country is
  // only for people who are browsing.
  const visitor = useVisitorCountry();
  const country = isLoggedIn ? null : visitor.country;

  useEffect(() => {
    // Wait for the session (so a signed-in brand is priced as itself from the
    // first request, not as a visitor and then again) and, for visitors, for
    // the country list so the first request is already for the right country.
    if (!isInitialized) return;
    if (!isLoggedIn && visitor.loading) return;
    const loadPlans = async () => {
      try {
        const filtered = await fetchPlans(country);
        setPlans(filtered);
      } catch (err: unknown) {
        console.error("Failed to fetch plans", err);

        // Check for network/server errors
        if (axios.isAxiosError(err)) {
          if (
            err.code === "ERR_NETWORK" ||
            err.message?.includes("Network Error")
          ) {
            toast.error(t("toast.serverUnreachable"));
          } else if (!err.response) {
            toast.error(t("toast.cannotReach"));
          } else {
            toast.error(t("toast.fetchFailed"));
          }
        } else {
          toast.error(t("toast.fetchFailed"));
        }
      }
    };
    loadPlans();
  }, [country, isInitialized, isLoggedIn, visitor.loading]);

  // Re-quote the custom plan whenever the scan slider moves (debounced so
  // dragging doesn't fire a request per pixel).
  useEffect(() => {
    if (!isInitialized) return;
    if (!isLoggedIn && visitor.loading) return;
    const timer = setTimeout(() => {
      fetchCustomPlanQuote(customScans, country)
        .then((quote) => {
          setCustomPrice(quote.amount);
          setCustomCurrency(quote.currency);
        })
        .catch((err: unknown) =>
          console.error("Failed to fetch custom plan quote", err),
        );
    }, 250);
    return () => clearTimeout(timer);
  }, [customScans, country, isInitialized, isLoggedIn, visitor.loading]);

  const handleSelectPlan = async (plan: PlanType) => {
    if (!isLoggedIn) {
      localStorage.setItem("selectedPlanId", plan.id.toString());
      if (plan.id === CUSTOM_PLAN_ID) {
        localStorage.setItem("selectedPlanScans", customScans.toString());
      }
      router.push("/app/sign-up");
      return;
    }

    setLoadingPlanId(plan.id);

    // Plan changes go through /subscription/change-plan. The old path wrote
    // subscribed_package_id straight onto brand_detail, which the server no
    // longer accepts — a plan and the inventory it buys have to move together,
    // and money has to change hands for an upgrade.
    const { data, error } = await changePlan({
      packageId: plan.id,
      totalScans: plan.id === CUSTOM_PLAN_ID ? customScans : undefined,
    });
    setLoadingPlanId(null);

    if (error) {
      if (error.needsSubscribe) {
        toast.info(t("toast.subscribeFirst"));
        router.push("/app/subscription-page");
        return;
      }
      toast.error(error.message, { autoClose: error.overCap ? 8000 : 5000 });
      return;
    }

    if (data?.scheduled) {
      // The server's message is English; in other languages the translated
      // line says the same thing.
      toast.success(
        (locale === "en" && data.message) || t("toast.scheduled", { plan: plan.name }),
      );
      if (Brand) setBrand({ ...Brand, pending_package_id: plan.id });
      return;
    }

    toast.success(t("toast.switched", { plan: plan.name }));
    if (Brand) {
      setBrand({ ...Brand, subscribed_package_id: plan.id, pending_package_id: null });
    }
  };

  const ctaLabel = (planId: number) =>
    isLoggedIn && Brand?.subscribed_package_id === planId
      ? t("cta.current")
      : isLoggedIn
        ? t("cta.switch")
        : t("cta.trial");

  const cta = (plan: PlanType) => (
    <>
      <Button
        fullWidth
        size="md"
        variant={plan.id === POPULAR_PLAN_ID ? "primary" : "secondary"}
        loading={loadingPlanId === plan.id}
        disabled={isLoggedIn && Brand?.subscribed_package_id === plan.id}
        onClick={() => onSelect(plan)}
      >
        {ctaLabel(plan.id)}
      </Button>
      {/* The trial's length and "no card" are what lower the barrier, but
          they don't fit on the button at this card width. */}
      {!isLoggedIn && (
        <p className="mt-2 text-center text-xs text-content-subtle">
          {t("trialNote")}
        </p>
      )}
    </>
  );

  // Closing the modal first, so a CTA pressed inside it doesn't leave the
  // dialog open over the sign-up redirect or the success toast.
  const onSelect = (plan: PlanType) => {
    setDetails(null);
    handleSelectPlan(plan);
  };

  const customPlan: PlanType = {
    id: CUSTOM_PLAN_ID,
    name: t("customName"),
    monthly_price: customPrice,
    yearly_price: customPrice * 12,
    description: t("customDescription"),
    scans: customScans,
    currency: customCurrency,
  };

  const detailsFeatures = (plan: PlanType) =>
    plan.id === CUSTOM_PLAN_ID
      ? planFeatures(plan.id, customScans)
      : planFeatures(plan.id);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <h2 className="sr-only">{t("srHeading")}</h2>

      <div className="mb-8">
        <PricesFor
          country={country}
          onChange={visitor.setCountry}
          currency={plans[0]?.currency ?? customCurrency}
          signedIn={isLoggedIn}
        />
      </div>

      {/* 1 → 2 → 4 columns. Cards are the plan's key facts only; the full
          feature list is one tap away in a dialog, so every card in the row
          is the same height without a nine-line list stretching it. */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            compareAt={Number(plan.monthly_price) * 2}
            badge={
              plan.id === POPULAR_PLAN_ID ? (
                <Badge tone="info">{t("mostPopular")}</Badge>
              ) : (
                <Badge tone="success">{t("discount")}</Badge>
              )
            }
            className={plan.id === POPULAR_PLAN_ID ? "border-brand" : undefined}
            onShowDetails={() => setDetails(plan)}
            footer={cta(plan)}
          />
        ))}

        <PlanCard
          plan={customPlan}
          priceOverride={customPrice}
          compareAt={customPrice * 2}
          badge={<Badge tone="success">{t("discount")}</Badge>}
          onShowDetails={() => setDetails(customPlan)}
          footer={cta(customPlan)}
        >
          <CustomPlanSizer value={customScans} onChange={setCustomScans} />
        </PlanCard>
      </div>

      <PlanDetailsModal
        open={details !== null}
        onClose={() => setDetails(null)}
        name={details?.name ?? ""}
        price={details ? Number(details.monthly_price) : 0}
        perViewRate={details?.per_view_rate}
        currency={details?.currency}
        features={details ? detailsFeatures(details) : []}
        action={details ? cta(details) : undefined}
      />
    </div>
  );
}
