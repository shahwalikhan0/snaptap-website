"use client";

import React, { useState } from "react";
import dayjs from "dayjs";
import { Button as AntButton, Modal } from "antd";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { planProductLimit, type PlanType } from "../types/plan";
import { PlanCard } from "@/app/app/components/plans/PlanCard";
import { PlanDetailsModal } from "@/app/app/components/plans/PlanDetailsModal";
import { Badge, Button } from "@/app/app/components/ui";
import { CustomPlanSizer, CUSTOM_MIN_PRODUCTS } from "../pricing/components/CustomPlanSizer";
import { toast } from "@/app/utils/toast";
import { featuresMap } from "../pricing/constants/data";
import { fetchPaymentMethod } from "./services/paymentApi";
import {
  changePlan,
  cancelSubscription,
  fetchSubscription,
  type SubscriptionState,
} from "./services/subscriptionApi";
import { fetchCustomPlanQuote } from "../pricing/services/pricingApi";
import { formatPrice } from "@/app/utils/currency";

/** Same ids the pricing page uses for the same marks. */
const POPULAR_PLAN_ID = 2;
const CUSTOM_PLAN_ID = 4;

export default function ChangePlan({ plan }: { plan: PlanType[] | null }) {
  const { Brand, setBrand } = useAdmin();
  const [loadingPlanId, setLoadingPlanId] = useState<number | null>(null);
  const [hasCard, setHasCard] = useState<boolean | null>(null);
  const [details, setDetails] = useState<PlanType | null>(null);

  React.useEffect(() => {
    fetchPaymentMethod()
      .then((method) => setHasCard(method?.status === "active"))
      .catch(() => setHasCard(null)); // unknown — don't block plan changes
  }, []);

  // The live subscription, not the `brand` cookie: that cookie is written at
  // login and never refreshed, so a brand that subscribed later still read
  // as "no plan" here — no card was marked current and every button said
  // Upgrade. The cookie is only the fallback while this loads.
  const [sub, setSub] = useState<SubscriptionState | null>(null);
  const loadSub = React.useCallback(() => {
    fetchSubscription()
      .then((s) => setSub(s ?? null))
      .catch((err: unknown) => console.error("Failed to load subscription", err));
  }, []);
  React.useEffect(() => loadSub(), [loadSub]);

  const currentId = sub ? sub.plan_id : (Brand?.subscribed_package_id ?? null);
  const currentScans = sub ? sub.total_scans : (Brand?.total_scans ?? 0);
  const totalProducts = sub
    ? sub.products_used
    : (Brand?.active_products || 0) + (Brand?.in_active_products || 0);
  const customMin = Math.max(CUSTOM_MIN_PRODUCTS, totalProducts);

  /* Custom Plan State: starts at the brand's current custom size, if any. */
  const [customScans, setCustomScans] = useState(CUSTOM_MIN_PRODUCTS);
  React.useEffect(() => {
    setCustomScans(
      currentId === CUSTOM_PLAN_ID && currentScans
        ? Math.max(customMin, currentScans)
        : customMin,
    );
  }, [currentId, currentScans, customMin]);
  // Quoted by the server (single source of truth for the formula + the
  // brand's regional rate), debounced while the slider is dragged.
  const [customPrice, setCustomPrice] = useState(0);
  React.useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomPlanQuote(customScans)
        .then((quote) => setCustomPrice(quote.amount))
        .catch((err: unknown) =>
          console.error("Failed to fetch custom plan quote", err),
        );
    }, 250);
    return () => clearTimeout(timer);
  }, [customScans]);

  /* Cancel Plan State */
  const [isCancelModalVisible, setIsCancelModalVisible] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleUpdatePlan = async (
    planId: number,
    planName: string,
    customLimit?: number,
  ) => {
    if (hasCard === false) {
      toast.warn(
        "Add a payment method first (Billing & Payments tab) so the change can be charged.",
        { autoClose: 6000 },
      );
      return;
    }
    setLoadingPlanId(planId);

    // Plan changes go through /subscription/change-plan, not update-detail.
    // The server decides upgrade vs downgrade from the price and treats them
    // asymmetrically: an upgrade is charged prorated and applies now, a
    // downgrade is queued for the next renewal. That asymmetry is what keeps
    // SnapTap off refunds entirely — nothing here can ever owe money back.
    const { data, error } = await changePlan({
      packageId: planId,
      totalScans: planId === CUSTOM_PLAN_ID && customLimit ? customLimit : undefined,
    });
    setLoadingPlanId(null);

    if (error) {
      // Over the smaller plan's cap: refused outright rather than queued, so
      // the brand finds out now instead of at renewal.
      toast.error(error.message, { autoClose: error.overCap ? 8000 : 5000 });
      return;
    }

    if (data?.scheduled) {
      toast.success(data.message || `Switching to ${planName} at your next renewal.`);
      if (Brand) setBrand({ ...Brand, pending_package_id: planId });
      loadSub();
      return;
    }

    toast.success(
      data?.prorated_charge
        ? `You're on ${planName}. Charged ${formatPrice(data.prorated_charge)} for the rest of this period.`
        : `You're on ${planName}.`,
    );
    if (Brand) {
      setBrand({ ...Brand, subscribed_package_id: planId, pending_package_id: null });
    }
    loadSub();
  };

  const handleCancelPlan = async () => {
    setCancelling(true);
    const { data, error } = await cancelSubscription();
    setCancelling(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    // Cancelling is no longer destructive: prepaid means the period is already
    // paid for, so access continues to its end and nothing is deleted. The old
    // flow wiped every product immediately, which also erased that month's
    // unbilled usage on the way out.
    toast.success(data?.message || "Your subscription will not renew.");
    if (Brand) setBrand({ ...Brand, cancel_at_period_end: true });
    loadSub();
    setIsCancelModalVisible(false);
  };

  if (!plan || !Brand) return null;


  // The package list also carries the Custom row; it gets its own card with
  // the sizer, so the fixed plans are the rest.
  const fixedPlans = plan.filter((p) => p.id !== CUSTOM_PLAN_ID);
  const customRow = plan.find((p) => p.id === CUSTOM_PLAN_ID);
  const customPlan: PlanType = {
    ...(customRow ?? { description: "Custom plan" }),
    id: CUSTOM_PLAN_ID,
    name: customRow?.name ?? "Custom",
    monthly_price: customPrice,
    yearly_price: customPrice * 12,
    scans: customScans,
    total_scans: customScans,
  };

  const currentPlan = plan.find((p) => p.id === currentId);

  // Close the dialog first, so it isn't left open over the result toast.
  const choose = (id: number, name: string, customLimit?: number) => {
    setDetails(null);
    handleUpdatePlan(id, name, customLimit);
  };

  const badgeFor = (p: PlanType) =>
    p.id === currentId ? (
      <Badge tone="info">Current plan</Badge>
    ) : p.id === POPULAR_PLAN_ID ? (
      <Badge tone="info">Most popular</Badge>
    ) : (
      <Badge tone="success">50% off</Badge>
    );

  const cancelButton = sub?.cancel_at_period_end ? (
    <Button fullWidth size="md" variant="secondary" disabled>
      Won&apos;t renew
    </Button>
  ) : (
    <Button
      fullWidth
      size="md"
      variant="secondary"
      className="text-danger-text hover:border-danger"
      onClick={() => {
        setDetails(null);
        setIsCancelModalVisible(true);
      }}
    >
      Cancel subscription
    </Button>
  );

  /** The card's action, shared with its details dialog. */
  const action = (p: PlanType) => {
    if (p.id === CUSTOM_PLAN_ID) {
      if (currentId !== CUSTOM_PLAN_ID) {
        return (
          <Button
            fullWidth
            size="md"
            loading={loadingPlanId === CUSTOM_PLAN_ID}
            onClick={() => choose(CUSTOM_PLAN_ID, customPlan.name, customScans)}
          >
            Switch to Custom
          </Button>
        );
      }
      return (
        <div className="flex flex-col gap-2">
          <Button
            fullWidth
            size="md"
            loading={loadingPlanId === CUSTOM_PLAN_ID}
            disabled={customScans === currentScans}
            onClick={() => choose(CUSTOM_PLAN_ID, customPlan.name, customScans)}
          >
            Update to {customScans} products
          </Button>
          {cancelButton}
        </div>
      );
    }

    if (p.id === currentId) return cancelButton;
    if (sub?.pending_plan?.id === p.id) {
      return (
        <Button fullWidth size="md" variant="secondary" disabled>
          Starts at your next renewal
        </Button>
      );
    }

    // A smaller plan the brand's inventory doesn't fit in is refused by the
    // server too; saying so on the button saves the round trip.
    const limit = planProductLimit(p);
    const overBy = limit !== undefined ? totalProducts - limit : 0;
    const isDowngrade =
      currentId === CUSTOM_PLAN_ID ||
      Number(p.monthly_price) < Number(currentPlan?.monthly_price ?? 0);

    return (
      <Button
        fullWidth
        size="md"
        variant={isDowngrade ? "secondary" : "primary"}
        loading={loadingPlanId === p.id}
        disabled={overBy > 0}
        onClick={() => choose(p.id, p.name)}
      >
        {overBy > 0
          ? `Remove ${overBy} product${overBy === 1 ? "" : "s"} to switch`
          : isDowngrade
            ? `Downgrade to ${p.name}`
            : `Upgrade to ${p.name}`}
      </Button>
    );
  };

  const detailsFeatures = (p: PlanType) =>
    p.id === CUSTOM_PLAN_ID
      ? [`Up to ${customScans} products in inventory`, ...(featuresMap[3] ?? []).slice(1)]
      : (featuresMap[p.id] ?? []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-title font-semibold text-content">Change Your Plan</h2>
        <p className="mt-1 text-sm text-content-muted">
          Upgrades apply now and are charged for the rest of this period.
          Downgrades take effect at your next renewal.
        </p>
      </div>

      {/* The pricing page's cards: the three facts that decide a plan, with
          the full list behind "See everything included". */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {fixedPlans.map((p) => (
          <PlanCard
            key={p.id}
            plan={p}
            compareAt={Number(p.monthly_price) * 2}
            badge={badgeFor(p)}
            className={p.id === currentId ? "border-brand" : undefined}
            onShowDetails={() => setDetails(p)}
            footer={action(p)}
          />
        ))}

        <PlanCard
          plan={customPlan}
          priceOverride={customPrice}
          compareAt={customPrice * 2}
          badge={badgeFor(customPlan)}
          className={currentId === CUSTOM_PLAN_ID ? "border-brand" : undefined}
          onShowDetails={() => setDetails(customPlan)}
          footer={action(customPlan)}
        >
          <CustomPlanSizer value={customScans} onChange={setCustomScans} min={customMin} />
        </PlanCard>
      </div>

      <PlanDetailsModal
        open={details !== null}
        onClose={() => setDetails(null)}
        name={details?.name ?? ""}
        price={details ? Number(details.monthly_price) : 0}
        perViewRate={details?.per_view_rate}
        features={details ? detailsFeatures(details) : []}
        action={details ? action(details) : undefined}
      />

      <Modal
        title={<span className="text-lg font-bold text-content">Cancel subscription</span>}
        open={isCancelModalVisible}
        onCancel={() => setIsCancelModalVisible(false)}
        footer={null}
        centered
      >
        {/* Cancelling is no longer destructive. Prepaid means this period is
            already paid for, so access runs to its end and nothing is deleted
            — the old copy promised permanent deletion, which would now be a
            lie, and the password gate was guarding an action that no longer
            destroys anything. */}
        <div className="p-2">
          <p className="text-content-muted mb-4 leading-relaxed">
            Your subscription will <strong className="text-content">not renew</strong>.
            You keep full access until{" "}
            <strong className="text-content">
              {(sub?.period_end ?? Brand.period_end)
                ? dayjs(sub?.period_end ?? Brand.period_end).format("MMMM D, YYYY")
                : "the end of your current period"}
            </strong>{" "}
            — you have already paid for it.
          </p>
          <p className="text-content-muted text-sm mb-6 leading-relaxed">
            Nothing is deleted today. After your period ends your products stop
            showing to customers, and your 3D models are kept for a while in
            case you come back. You can resume any time before then.
          </p>
          <div className="flex gap-3">
            <AntButton
              size="large"
              className="flex-1 h-12 rounded-full font-bold"
              onClick={() => setIsCancelModalVisible(false)}
            >
              Keep my plan
            </AntButton>
            <AntButton
              danger
              type="primary"
              size="large"
              loading={cancelling}
              onClick={handleCancelPlan}
              className="flex-1 h-12 rounded-full font-bold"
            >
              Cancel renewal
            </AntButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
