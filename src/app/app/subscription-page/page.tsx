"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { SPRING_DEFAULT } from "@/app/utils/motion";
import SubscriptionComponent from "./subscription-component";
import MyPlan from "./my-plan";
import ChangePlan from "./change-plan";
import BillingHistory from "./billing-history";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { PlanType } from "../types/plan";
import { useRouter } from "next/navigation";
import { toast } from "@/app/utils/toast";
import { useTranslations } from "next-intl";
import { fetchAllPlans } from "../pricing/services/pricingApi";
import { completeSetupSession } from "./services/paymentApi";
import { AdminPage } from "@/app/app/components/admin/AdminPage";
import { PageHeader } from "@/app/app/components/ui";

export default function SubscriptionPage() {
  const router = useRouter();
  const { isLoggedIn, Admin, isInitialized } = useAdmin();
  const t = useTranslations("billing");
  const [selectedPage, setSelectedPage] = useState("my-plan");
  const [plan, setPlan] = useState<PlanType[] | null>(null);
  const [loading, setLoading] = useState(true);
  const hasMounted = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const alertMsg = params.get("alert");
      if (alertMsg) {
        setTimeout(() => toast.error(alertMsg), 300);
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
  }, []);

  // Safepay card-setup return: /app/subscription-page?setup=success
  // (the server confirms the card against Safepay's wallet — no params needed)
  useEffect(() => {
    if (typeof window === "undefined" || !isInitialized || !isLoggedIn) return;
    const params = new URLSearchParams(window.location.search);
    const setup = params.get("setup");
    if (!setup) return;

    window.history.replaceState({}, "", window.location.pathname);
    // The payment method card lives on the Billing & Payments tab
    setSelectedPage("billing-history");

    if (setup === "cancelled") {
      toast.info(t("toast.setupCancelled"));
      return;
    }

    if (setup === "success") {
      completeSetupSession()
        .then(() => {
          toast.success(t("toast.cardSaved"));
        })
        .catch((err: unknown) => {
          console.error("Card setup completion failed:", err);
          toast.error(t("toast.cardConfirmFailed"));
        });
    }
  }, [isInitialized, isLoggedIn]);

  useEffect(() => {
    const fetchPackage = async () => {
      if (!isInitialized) return;

      if (!isLoggedIn) {
        if (!hasMounted.current) {
          toast.error(t("toast.loginRequired"));
        }
        router.push(
          `/app/login?redirect=${encodeURIComponent(window.location.pathname)}`,
        );
        return;
      }
      hasMounted.current = true;
      try {
        setLoading(true);
        const plans = await fetchAllPlans();
        setPlan(plans);
      } catch (err: unknown) {
        console.error("Error fetching Package:", err);
        toast.error(t("toast.plansFailed"));
      } finally {
        setLoading(false);
      }
    };

    if (isInitialized) {
      fetchPackage();
    }
  }, [isInitialized, isLoggedIn, router]);

  const renderRightPanel = () => {
    switch (selectedPage) {
      case "change-plan":
        return <ChangePlan plan={plan} />;
      case "billing-history":
        return <BillingHistory />;
      default:
        return <MyPlan onNavigate={setSelectedPage} />;
    }
  };

  if (!isInitialized || loading) {
    return (
      <AdminPage className="animate-pulse space-y-6">
          <div className="h-9 w-1/2 rounded-brand bg-surface-inset" />
          <div className="flex gap-2">
            <div className="h-9 w-28 rounded-full bg-surface-inset" />
            <div className="h-9 w-32 rounded-full bg-surface-inset" />
            <div className="h-9 w-40 rounded-full bg-surface-inset" />
          </div>
          <div className="h-48 rounded-card bg-surface-inset" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="h-32 rounded-card bg-surface-inset" />
            <div className="h-32 rounded-card bg-surface-inset" />
          </div>
      </AdminPage>
    );
  }

  if (!Admin) return null;

  return (
    <AdminPage>
        <PageHeader
          title={t("title")}
          subtitle={t("subtitle")}
        />

        {/* Section tabs, not a second rail — the app rail is the only rail. */}
        <div className="mb-8">
          <SubscriptionComponent
            selectedPage={selectedPage}
            onSelect={setSelectedPage}
          />
        </div>

        <MotionContainer key={selectedPage}>{renderRightPanel()}</MotionContainer>
    </AdminPage>
  );
}

// Fades the panel in on tab switch. Previously used `animate-in`/`fade-in`
// Tailwind classes that do nothing without the tailwindcss-animate plugin,
// which isn't installed — the "transition" was never actually running.
const MotionContainer = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_DEFAULT}
    >
      {children}
    </motion.div>
  );
};
