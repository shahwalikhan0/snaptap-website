"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/app/utils/toast";
import { useTranslations } from "next-intl";

import { useAdmin } from "../../hooks/useAdminContext";
import { AdminPage } from "@/app/app/components/admin/AdminPage";
import { PageHeader, SegmentedControl } from "@/app/app/components/ui";
import { cn } from "@/app/utils/cn";

import type { BrandCounts, InsightsRange, ViewsAnalytics } from "./types";
import {
  fetchBrandCounts,
  fetchSubscription,
  fetchViewsAnalytics,
  type SubscriptionState,
} from "./services/insightsApi";
import { RANGE_OPTIONS } from "./utils";
import { KpiStrip } from "./components/KpiStrip";
import { ViewsChart } from "./components/ViewsChart";
import { TopProducts } from "./components/TopProducts";
import { PlanUsageCard } from "./components/PlanUsageCard";
import { InsightsSkeleton } from "./components/Skeletons";

const RANGE_KEY = "snaptap.insights.range";

/**
 * How the catalog is doing in AR: a range picker, the headline numbers
 * against the period before, views over time, the products driving them,
 * and the plan they count against. The shape Shopify, Stripe and Vercel
 * analytics share.
 */
export default function InsightsPage() {
  const router = useRouter();
  const { isLoggedIn, Admin, isInitialized } = useAdmin();
  const t = useTranslations("insights");

  const [range, setRange] = useState<InsightsRange>("30d");
  const [views, setViews] = useState<ViewsAnalytics | null>(null);
  const [counts, setCounts] = useState<BrandCounts | null>(null);
  const [sub, setSub] = useState<SubscriptionState | null>(null);
  const [rangeLoading, setRangeLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const requestId = useRef(0);

  // The range is a working preference, kept for the next visit.
  useEffect(() => {
    const saved = localStorage.getItem(RANGE_KEY);
    if (RANGE_OPTIONS.some((o) => o.id === saved)) setRange(saved as InsightsRange);
  }, []);
  const changeRange = (r: InsightsRange) => {
    setRange(r);
    localStorage.setItem(RANGE_KEY, r);
  };

  useEffect(() => {
    if (!isInitialized) return;
    if (!isLoggedIn) {
      router.push(`/app/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  }, [isInitialized, isLoggedIn, router]);

  // Plan and product counts don't depend on the range: read them once.
  useEffect(() => {
    if (!isInitialized || !isLoggedIn) return;
    fetchSubscription()
      .then(setSub)
      .catch((err: unknown) => console.error("Failed to load subscription:", err));
    fetchBrandCounts()
      .then(setCounts)
      .catch((err: unknown) => console.error("Failed to load product counts:", err));
  }, [isInitialized, isLoggedIn, Admin?.id]);

  // Views follow the range. Only the latest request may write, so clicking
  // 7D then 12M quickly can't end on 7D's numbers under a 12M label.
  useEffect(() => {
    if (!isInitialized || !isLoggedIn) return;
    const id = ++requestId.current;
    setRangeLoading(true);
    fetchViewsAnalytics(range)
      .then((data) => {
        if (id !== requestId.current) return;
        setViews(data);
        setFailed(false);
      })
      .catch((err: unknown) => {
        if (id !== requestId.current) return;
        console.error("Failed to load view analytics:", err);
        setFailed(true);
        toast.error(t("loadFailedToast"));
      })
      .finally(() => id === requestId.current && setRangeLoading(false));
  }, [range, isInitialized, isLoggedIn, Admin?.id]);

  if (!views) {
    return failed ? (
      <AdminPage>
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
        <p className="text-sm text-content-muted">
          {t("loadFailed")}{" "}
          <button
            type="button"
            className="font-medium text-brand-text hover:underline"
            onClick={() => changeRange(range === "30d" ? "7d" : "30d")}
          >
            {t("tryAgain")}
          </button>
        </p>
      </AdminPage>
    ) : (
      <InsightsSkeleton />
    );
  }

  return (
    <AdminPage>
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <SegmentedControl
            items={RANGE_OPTIONS.map((o) => ({
              id: o.id,
              label: t(`range.${o.id}.short`),
              ariaLabel: t(`range.${o.id}.long`),
            }))}
            value={range}
            onChange={changeRange}
            kind="options"
            size="sm"
            ariaLabel={t("dateRange")}
          />
        }
      />

      {/* While another range loads, the current numbers stay and dim, so the
          layout doesn't collapse to skeletons and back. */}
      <div
        aria-busy={rangeLoading}
        className={cn(
          "space-y-6 transition-opacity duration-150",
          rangeLoading && "pointer-events-none opacity-60",
        )}
      >
        <KpiStrip data={views} counts={counts} />
        <ViewsChart data={views} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <TopProducts data={views} />
          <PlanUsageCard
            sub={sub}
            productCount={counts ? counts.active_products + counts.in_active_products : null}
          />
        </div>
      </div>
    </AdminPage>
  );
}
