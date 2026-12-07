"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAdmin } from "../../hooks/useAdminContext";
import { toast } from "react-toastify";
import { PlanType } from "../types/plan";
import { PlanCard } from "@/app/app/components/plans/PlanCard";
import { PlanDetailsModal } from "@/app/app/components/plans/PlanDetailsModal";
import { Badge, Button } from "@/app/app/components/ui";
import { featuresMap } from "./constants/data";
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

  const [plans, setPlans] = useState<PlanType[]>([]);
  const [loadingPlanId, setLoadingPlanId] = useState<number | null>(null);
  const router = useRouter();
  const { isLoggedIn, setBrand, Brand } = useAdmin();

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const filtered = await fetchPlans();
        setPlans(filtered);
      } catch (err: unknown) {
        console.error("Failed to fetch plans", err);

        // Check for network/server errors
        if (axios.isAxiosError(err)) {
          if (
            err.code === "ERR_NETWORK" ||
            err.message?.includes("Network Error")
          ) {
            toast.error(
              "Server is not accessible. Please check your connection and try again.",
            );
          } else if (!err.response) {
            toast.error("Cannot reach the server. Please try again later.");
          } else {
            toast.error("Failed to fetch pricing plans. Please try again.");
          }
        } else {
          toast.error("Failed to fetch pricing plans. Please try again.");
        }
      }
    };
    loadPlans();
  }, []);

  // Re-quote the custom plan whenever the scan slider moves (debounced so
  // dragging doesn't fire a request per pixel).
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomPlanQuote(customScans)
        .then((quote) => setCustomPrice(quote.amount))
        .catch((err: unknown) =>
          console.error("Failed to fetch custom plan quote", err),
        );
    }, 250);
    return () => clearTimeout(timer);
  }, [customScans]);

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
        toast.info("Start your subscription from the subscription page first.");
        router.push("/app/subscription-page");
        return;
      }
      toast.error(error.message, { autoClose: error.overCap ? 8000 : 5000 });
      return;
    }

    if (data?.scheduled) {
      toast.success(data.message || `Switching to ${plan.name} at your next renewal.`);
      if (Brand) setBrand({ ...Brand, pending_package_id: plan.id });
      return;
    }

    toast.success(`You're on ${plan.name}.`);
    if (Brand) {
      setBrand({ ...Brand, subscribed_package_id: plan.id, pending_package_id: null });
    }
  };

  const ctaLabel = (planId: number) =>
    isLoggedIn && Brand?.subscribed_package_id === planId
      ? "Current plan"
      : isLoggedIn
        ? "Switch to this plan"
        : "Start free trial";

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
          7 days free · no card required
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
    name: "Custom",
    monthly_price: customPrice,
    yearly_price: customPrice * 12,
    description: "Custom plan",
    scans: customScans,
  };

  const detailsFeatures = (plan: PlanType) =>
    plan.id === CUSTOM_PLAN_ID
      ? [`Up to ${customScans} products in inventory`, ...featuresMap[3].slice(1)]
      : (featuresMap[plan.id] ?? []);

  return (
    <div className="mx-auto max-w-6xl px-2 pb-20 sm:px-4">
      <h2 className="mb-10 text-center text-heading font-bold text-content">
        Choose the plan that&apos;s right for you
      </h2>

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
                <Badge tone="info">Most popular</Badge>
              ) : (
                <Badge tone="success">50% off</Badge>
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
          badge={<Badge tone="success">50% off</Badge>}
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
        features={details ? detailsFeatures(details) : []}
        action={details ? cta(details) : undefined}
      />
    </div>
  );
}
