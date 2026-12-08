"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "@/app/utils/toast";
import { AxiosError } from "axios";

import { useAdmin } from "../../hooks/useAdminContext";
import { PageHeader, SegmentedControl, Skeleton, type SegmentedItem } from "@/app/app/components/ui";
import { AdminPage } from "@/app/app/components/admin/AdminPage";
import type { AdminDataType } from "@/app/app/types/admin-data";
import type { BrandDataType } from "@/app/app/types/brand-data";

import { ProfileSection } from "./components/ProfileSection";
import { BrandSection } from "./components/BrandSection";
import { AccountSection } from "./components/AccountSection";
import type { BrandDraft, ProfileDraft, SectionKey } from "./types";
import {
  fetchBrandDetail,
  updateProfile,
  updateBrandDetail,
  changePassword,
  deactivateAccount,
  deleteAccount,
  getApiErrorMessage,
} from "./services/profileApi";

const TABS: SegmentedItem<SectionKey>[] = [
  { id: "profile", label: "Profile", icon: "solar:user-circle-linear" },
  { id: "brand", label: "Brand", icon: "solar:shop-2-linear" },
  { id: "account", label: "Account", icon: "solar:shield-user-linear" },
];

const toBrandDraft = (b: Partial<BrandDataType>): BrandDraft => ({
  website_url: b.website_url ?? "",
  category: b.category ?? "",
  phone: b.phone ?? "",
  country: b.country ?? "",
  location: b.location ?? "",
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

  const [brandInitial, setBrandInitial] = useState<BrandDraft | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [brandSaving, setBrandSaving] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isLoggedIn) {
      toast.error("Please log in to manage your profile.");
      router.push(`/app/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    }
  }, [isInitialized, isLoggedIn, router]);

  useEffect(() => {
    if (!isInitialized || !isLoggedIn) return;
    let cancelled = false;
    fetchBrandDetail()
      .then((data) => !cancelled && data && setBrandInitial(toBrandDraft(data)))
      .catch((err: unknown) => {
        console.error("Error fetching brand details:", err);
        // Fall back to what the session has, so the form is still usable.
        if (!cancelled) setBrandInitial(toBrandDraft(Brand ?? {}));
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
      toast.success("Profile saved.");
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, "Couldn't save your profile.");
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
      toast.success("Password updated.");
      return true;
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Couldn't update your password."));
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
      if (Brand) setBrand({ ...Brand, ...(res?.data ?? draft) } as BrandDataType);
      toast.success("Brand details saved.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Couldn't save your brand details."));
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
      toast.error(getApiErrorMessage(err, "Couldn't deactivate your account."));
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
      toast.error(getApiErrorMessage(err, "Couldn't delete your account."));
      return false;
    } finally {
      setDeleting(false);
    }
  };

  if (!Admin) return null;

  return (
    <AdminPage>
      <PageHeader title="Manage Profile" subtitle="Your profile, your brand's details and your account." />

      <SegmentedControl
        items={TABS}
        value={tab}
        onChange={setTab}
        ariaLabel="Settings sections"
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
                <BrandSection initial={brandInitial} saving={brandSaving} onSave={saveBrand} />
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
