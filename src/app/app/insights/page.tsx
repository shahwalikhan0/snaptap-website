"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "../../hooks/useAdminContext";
import { AdminData, BrandData, BillingRecord, ViewTrendItem, TopProduct } from "./types";
import { useRouter } from "next/navigation";
import { usePalette } from "@/app/hooks/ThemeProvider";
import {
  fetchBrandDetail,
  fetchBillingCurrent,
  fetchTopViewedProducts,
  fetchViewTrend,
} from "./services/insightsApi";

import { BrandProfileCard } from "./components/BrandProfileCard";
import { StatsCards } from "./components/StatsCards";
import { ChartsSection } from "./components/ChartsSection";
import { SkeletonLoader } from "./components/Skeletons";

export default function InsightsPage() {
  const palette = usePalette();
  const router = useRouter();
  const { isLoggedIn, Admin, isInitialized } = useAdmin();
  const [localAdmin, setLocalAdmin] = useState<AdminData | null>(null);
  const [localBrand, setLocalBrand] = useState<BrandData | null>(null);
  const [billingInfo, setBillingInfo] = useState<BillingRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modelData, setModelData] = useState<ViewTrendItem[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);

  useEffect(() => {
    if (!isInitialized) return;
    const fetchData = async () => {
      if (!isLoggedIn) {
        setIsLoading(false);
        router.push(
          `/app/login?redirect=${encodeURIComponent(window.location.pathname)}`,
        );
        return;
      }

      try {
        if (Admin) {
          setLocalAdmin(Admin as AdminData);
        }

        // Fetch brand details
        const brandData = await fetchBrandDetail();
        setLocalBrand(brandData);

        // Try to fetch current billing info if Admin ID exists
        if (Admin?.id) {
          try {
            const billingData = await fetchBillingCurrent(Admin.id);
            if (billingData) {
              setBillingInfo(billingData);
              // Override the brand's totalBilling with actual current month amount if they differ
              if (brandData) {
                brandData.is_estimate = billingData.is_estimate;
                brandData.totalBilling = billingData.total_amount;
                // Force sync month/year to reflect the live data returned
                if (billingData.month) {
                  const m = new Date(billingData.month);
                  brandData.month = m.getMonth() + 1; // 1-indexed for display
                  brandData.year = m.getFullYear();
                }
              }
            }
          } catch (err: unknown) {
            console.error("Failed to fetch billing info", err);
          }
        }

        // Fetch product analytics
        try {
          const [topData, trendData] = await Promise.all([
            fetchTopViewedProducts(),
            fetchViewTrend(),
          ]);

          if (topData) {
            setTopProducts(topData);
          }

          if (trendData && trendData.length > 0) {
            const formattedTrend: ViewTrendItem[] = trendData.map((item) => ({
              month: item.month,
              views: item.views,
              sortKey: `${item.year_num}-${String(item.month_num).padStart(2, "0")}`,
            }));
            // Make sure they are sorted ascending by date
            formattedTrend.sort((a, b) =>
              a.sortKey.localeCompare(b.sortKey),
            );
            setModelData(formattedTrend);
          } else {
            // Fallback if no real views yet
            const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
            setModelData(months.map((m) => ({ month: m, views: 0, sortKey: "" })));
          }
        } catch (err: unknown) {
          console.error("Failed to fetch product analytics", err);
        }
      } catch (err: unknown) {
        console.error("Failed to fetch insights data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [Admin, isLoggedIn, isInitialized, router]);

  const admin = localAdmin;
  const brand = localBrand;

  if (isLoading || !admin || !brand) {
    return <SkeletonLoader />;
  }

  const scanUsage =
    (brand?.total_scans ?? 0) > 0
      ? (((brand?.total_scans ?? 0) - (brand?.scans_remaining ?? 0)) /
          (brand?.total_scans ?? 1)) *
        100
      : 0;

  const productUsage =
    (brand?.active_products ?? 0) + (brand?.in_active_products ?? 0) > 0
      ? ((brand?.active_products ?? 0) /
          ((brand?.active_products ?? 0) + (brand?.in_active_products ?? 0))) *
        100
      : 0;

  const productData = [
    { name: "Active", value: brand?.active_products || 0 },
    { name: "Inactive", value: brand?.in_active_products || 0 },
  ];

  // Active = brand blue, inactive = muted slate. Was emerald/slate, which
  // made the donut the only emerald thing on an otherwise blue dashboard.
  const COLORS = [palette.brand, palette.lineStrong];

  const categoryIcons: Record<string, string> = {
    Aerospace: "mdi:rocket-launch-outline",
    Technology: "mdi:laptop",
    Fashion: "mdi:tshirt-crew-outline",
    Food: "mdi:food",
    Healthcare: "mdi:heart-pulse",
    Education: "mdi:school-outline",
    RealEstate: "mdi:home-city-outline",
    Furniture: "mdi:sofa-outline",
  };

  const categoryKey = brand?.category
    ? brand.category.replace(/ & /g, "").replace(/\s/g, "")
    : undefined;
  const categoryIcon =
    categoryKey && categoryIcons[categoryKey]
      ? categoryIcons[categoryKey]
      : "mdi:tag-outline";

  return (
    <div className="px-4 pt-8 pb-16 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-content tracking-tight">
            Insights
          </h1>
          <p className="text-content-muted mt-1">
            Overview of your brand&apos;s performance metrics.
          </p>
        </div>

        <BrandProfileCard
          admin={admin}
          brand={brand}
          categoryIcon={categoryIcon}
        />

        <StatsCards
          brand={brand}
          scanUsage={scanUsage}
          productUsage={productUsage}
        />

        <ChartsSection
          modelData={modelData}
          productData={productData}
          colors={COLORS}
          topProducts={topProducts}
        />
      </div>
    </div>
  );
}
