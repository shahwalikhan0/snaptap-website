"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "@/app/utils/toast";
import { AxiosError } from "axios";
import { useTranslations } from "next-intl";

import { useAdmin } from "../../hooks/useAdminContext";
import { PageHeader, SegmentedControl, Skeleton, type SegmentedItem } from "@/app/app/components/ui";
import { AdminPage } from "@/app/app/components/admin/AdminPage";
import type { AdminDataType } from "@/app/app/types/admin-data";
import type { BrandDataType } from "@/app/app/types/brand-data";

import { ProfileSection } from "./components/ProfileSection";
import { BrandSection } from "./components/BrandSection";
import { AccountSection } from "./components/AccountSection";
import type { BillingCurrencyInfo, BrandDraft, ProfileDraft, SectionKey } from "./types";
import {
  fetchBrandDetail,
  updateProfile,
  updateBrandDetail,
  changePassword,
  deactivateAccount,
  deleteAccount,
  getApiErrorMessage,
} from "./services/profileApi";

const TABS: { id: SectionKey; icon: string }[] = [
  { id: "profile", icon: "solar:user-circle-linear" },
  { id: "brand", icon: "solar:shop-2-linear" },
  { id: "account", icon: "solar:shield-user-linear" },
];

const toBrandDraft = (b: Partial<BrandDataType>): BrandDraft => ({
  website_url: b.website_url ?? "",
  category: b.category ?? "",
  phone: b.phone ?? "",
  country: b.country ?? "",
  location: b.location ?? "",
  product_currency: b.product_currency ?? "USD",
});

const toBilling = (b: Partial<BrandDataType>): BillingCurrencyInfo => ({
  billing_currency: b.billing_currency ?? "USD",
  next_billing_currency: b.next_billing_currency ?? null,
  next_billing_currency_from: b.next_billing_currency_from ?? null,
});

/**
 * Account settings as three tabs of self-contained cards, each with its own
 * save — the shape of Vercel's and GitHub's settings pages.
 *
 * The brand's details are read from the API on open rather than from the
 * `brand` cookie: that cookie is written at login and never refreshed, so it
 * goes stale (it still says "no plan" for a brand that subscribed later).
 */
const ManageProfilePage = () => {
  const router = useRouter();
  const { isLoggedIn, Admin, Brand, logout, setAdmin, setBrand, isInitialized } = useAdmin();
  const [tab, setTab] = useState<SectionKey>("profile");
  const t = useTranslations("profile");
  const tabs: SegmentedItem<SectionKey>[] = TABS.map((x) => ({ ...x, label: t(`tabs.${x.id}`) }));

  const [brandInitial, setBrandInitial] = useState<BrandDraft | null>(null);
  const [billing, setBilling] = useState<BillingCurrencyInfo | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [brandSaving, setBrandSaving] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isLoggedIn) {
      toast.error(t("toast.loginRequired"));
      router.push(`/app/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  }, [isInitialized, isLoggedIn, router]);

  useEffect(() => {
    if (!isInitialized || !isLoggedIn) return;
    let cancelled = false;
    fetchBrandDetail()
      .then((data) => {
        if (cancelled || !data) return;
        setBrandInitial(toBrandDraft(data));
        setBilling(toBilling(data));
      })
      .catch((err: unknown) => {
        console.error("Error fetching brand details:", err);
        // Fall back to what the session has, so the form is still usable.
        if (!cancelled) {
          setBrandInitial(toBrandDraft(Brand ?? {}));
          setBilling(toBilling(Brand ?? {}));
        }
      });
    return () => {
      cancelled = true;
    };
    // Brand is only the fallback; refetching whenever it changes would loop
    // with the setBrand() after a save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitialized, isLoggedIn]);

  const saveProfile = async (draft: ProfileDraft) => {
    setProfileSaving(true);
    try {
      const res = await updateProfile(draft);
      if (res?.data) setAdmin({ ...Admin, ...res.data } as AdminDataType);
      toast.success(t("toast.profileSaved"));
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, t("toast.profileFailed"));
      const field =
        err instanceof AxiosError ? (err.response?.data?.field as string | undefined) : undefined;
      // A field-scoped error (a taken username) is shown on the field itself.
      if (field) return { field, error: message };
      toast.error(message);
    } finally {
      setProfileSaving(false);
    }
  };

  const savePassword = async (currentPassword: string, newPassword: string) => {
    setPasswordSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success(t("toast.passwordUpdated"));
      return true;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, t("toast.passwordFailed")));
      return false;
    } finally {
      setPasswordSaving(false);
    }
  };

  const saveBrand = async (draft: BrandDraft) => {
    setBrandSaving(true);
    try {
      const res = await updateBrandDetail(draft);
      const saved = res?.data ? toBrandDraft(res.data) : draft;
      setBrandInitial(saved);
      if (res?.data) setBilling(toBilling(res.data));
      if (Brand) setBrand({ ...Brand, ...(res?.data ?? draft) } as BrandDataType);
      toast.success(t("toast.brandSaved"));
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, t("toast.brandFailed"));
      const field =
        err instanceof AxiosError ? (err.response?.data?.field as string | undefined) : undefined;
      // Country / product currency are validated against the server's lists;
      // show that answer on the field.
      if (field) return { field, error: message };
      toast.error(message);
    } finally {
      setBrandSaving(false);
    }
  };

  const deactivate = async () => {
    setDeactivating(true);
    try {
      const res = await deactivateAccount();
      if (!res?.success) return false;
      toast.success(res.message);
      if (res.warning) toast.info(res.warning, { autoClose: 10000 });
      setTimeout(() => logout(), 3000);
      return true;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, t("toast.deactivateFailed")));
      return false;
    } finally {
      setDeactivating(false);
    }
  };

  const remove = async (password: string) => {
    setDeleting(true);
    try {
      const res = await deleteAccount({ password });
      if (!res?.success) return false;
      toast.success(res.message, { autoClose: 10000 });
      setTimeout(() => logout(), 4000);
      return true;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, t("toast.deleteFailed")));
      return false;
    } finally {
      setDeleting(false);
    }
  };

  if (!Admin) return null;

  return (
    <AdminPage>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      <SegmentedControl
        items={tabs}
        value={tab}
        onChange={setTab}
        ariaLabel={t("sections")}
        className="mb-8"
      />

      {/* Forms read best at a line length, not the full frame. Left-aligned,
          so the page keeps the same left edge as every other one. */}
      <div className="max-w-3xl">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {tab === "profile" && (
              <ProfileSection
                admin={Admin}
                saving={profileSaving}
                onSave={saveProfile}
                passwordSaving={passwordSaving}
                onChangePassword={savePassword}
              />
            )}
            {tab === "brand" &&
              (brandInitial ? (
                <BrandSection initial={brandInitial} billing={billing} saving={brandSaving} onSave={saveBrand} />
              ) : (
                <Skeleton className="h-96 w-full rounded-card" />
              ))}
            {tab === "account" && (
              <AccountSection
                deactivating={deactivating}
                deleting={deleting}
                onDeactivate={deactivate}
                onDelete={remove}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </AdminPage>
  );
};

export default ManageProfilePage;
