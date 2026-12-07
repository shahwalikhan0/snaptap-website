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
import { toast } from "react-toastify";
import { fetchAllPlans } from "../pricing/services/pricingApi";
import { completeSetupSession } from "./services/paymentApi";

export default function SubscriptionPage() {
  const router = useRouter();
  const { isLoggedIn, Admin, isInitialized } = useAdmin();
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
      toast.info("Card setup was cancelled.");
      return;
    }

    if (setup === "success") {
      completeSetupSession()
        .then(() => {
          toast.success("Payment method saved! Your invoices will now be charged automatically.");
        })
        .catch((err: unknown) => {
          console.error("Card setup completion failed:", err);
          toast.error("We could not confirm your card with Safepay. Please try again.");
        });
    }
  }, [isInitialized, isLoggedIn]);

  useEffect(() => {
    const fetchPackage = async () => {
      if (!isInitialized) return;

      if (!isLoggedIn) {
        if (!hasMounted.current) {
          toast.error("Please log in to manage your subscription.");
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
        toast.error("Failed to load subscription plans.");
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
      <div className="px-4 pt-8 pb-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl animate-pulse space-y-6">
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
        </div>
      </div>
    );
  }

  if (!Admin) return null;

  return (
    <div className="px-4 pt-8 pb-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <h1 className="text-heading font-bold text-content">
            Billing &amp; Plan
          </h1>
          <p className="mt-1 text-sm text-content-muted">
            Your subscription, usage and payment history.
          </p>
        </div>

        {/* Section tabs, not a second rail — the app rail is the only rail. */}
        <div className="mb-8">
          <SubscriptionComponent
            selectedPage={selectedPage}
            onSelect={setSelectedPage}
          />
        </div>

        <MotionContainer key={selectedPage}>{renderRightPanel()}</MotionContainer>
      </div>
    </div>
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
