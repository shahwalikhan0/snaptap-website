"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "../../hooks/useAdminContext";
import { Result } from "antd";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/app/app/components/ui";
import { toast } from "@/app/utils/toast";
import axios from "axios";
import {
  reactivateAccount,
  cancelDeletion,
} from "./services/reactivateApi";

export default function ReactivatePage() {
  const { Admin, setAdmin, token, logout } = useAdmin();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const t = useTranslations("auth.reactivate");
  const en = useLocale() === "en";

  useEffect(() => {
    if (Admin?.account_status === "active") {
      router.replace("/app/inventory");
    }
  }, [Admin, router]);

  const isPendingDeletion = Admin?.account_status === "pending_deletion";

  const handleAction = async () => {
    setLoading(true);
    try {
      if (!token) {
        toast.error(t("noToken"));
        return;
      }
      const apiCall = isPendingDeletion ? cancelDeletion : reactivateAccount;
      const data = await apiCall(token);

      if (data.success) {
        toast.success((en && data.message) || t("restored"));
        if (Admin) {
          setAdmin({ ...Admin, account_status: "active" });
        }
        setTimeout(() => {
          router.replace("/app/inventory");
        }, 1500);
      }
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error || t("failed")
        : t("failed");
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (!Admin) return null;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 items-center justify-center p-6 w-full">

      <div className="max-w-lg w-full bg-white p-8 md:p-12 rounded-brand shadow-card-hover text-center">
        <Result
          status={isPendingDeletion ? "warning" : "error"}
          title={
            <span className="text-2xl font-bold text-slate-800">
              {isPendingDeletion ? t("pendingTitle") : t("deactivatedTitle")}
            </span>
          }
          subTitle={
            <div className="text-slate-600 text-base mt-2">
              {isPendingDeletion ? t("pendingBody") : t("deactivatedBody")}
            </div>
          }
          extra={[
            <Button
              loading={loading}
              onClick={handleAction}
              fullWidth
              className="mt-6 h-14 text-lg"
              key="restore"
            >
              {isPendingDeletion ? t("cancelDeletion") : t("reactivate")}
            </Button>,
            <div key="logout-link" className="mt-6">
              <button
                onClick={logout}
                className="text-slate-500 hover:text-red-500 font-semibold transition-colors"
              >
                {t("logout")}
              </button>
            </div>,
          ]}
        />
      </div>
    </div>
  );
}
