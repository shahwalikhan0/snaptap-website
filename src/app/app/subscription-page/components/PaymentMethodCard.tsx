"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { Modal } from "antd";
import { Button } from "@/app/app/components/ui";
import { Icon } from "@iconify/react";
import axios from "axios";
import { toast } from "@/app/utils/toast";
import { useTranslations } from "next-intl";
import {
  completeSetupSession,
  createSetupSession,
  fetchPaymentMethod,
  removePaymentMethod,
  PaymentMethodInfo,
} from "../services/paymentApi";

// Safepay's hosted page dead-ends on "Card saved successfully" without
// redirecting back, so setup opens in a NEW tab and this card polls the
// server (which claims the instrument from the Safepay wallet) until the
// card shows up or the user gives up.
const POLL_INTERVAL_MS = 4000;
const POLL_TIMEOUT_MS = 5 * 60 * 1000;

export function PaymentMethodCard() {
  const [method, setMethod] = useState<PaymentMethodInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [awaitingCard, setAwaitingCard] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollStartedAt = useRef(0);
  const t = useTranslations("billing.card");

  const stopPolling = useCallback(() => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
    setAwaitingCard(false);
  }, []);

  const claimAndFetch = useCallback(async (): Promise<PaymentMethodInfo | null> => {
    let data = await fetchPaymentMethod();
    if (data && data.status !== "active") {
      try {
        await completeSetupSession();
        data = await fetchPaymentMethod();
      } catch {
        // no card saved on Safepay yet
      }
    }
    return data;
  }, []);

  const loadMethod = useCallback(async () => {
    try {
      setLoading(true);
      setMethod(await claimAndFetch());
    } catch (err: unknown) {
      console.error("Failed to load payment method:", err);
    } finally {
      setLoading(false);
    }
  }, [claimAndFetch]);

  useEffect(() => {
    loadMethod();
    const onFocus = () => loadMethod();
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, [loadMethod]);

  const startPolling = useCallback(() => {
    setAwaitingCard(true);
    pollStartedAt.current = Date.now();
    pollTimer.current = setInterval(async () => {
      if (Date.now() - pollStartedAt.current > POLL_TIMEOUT_MS) {
        stopPolling();
        return;
      }
      try {
        const data = await claimAndFetch();
        if (data?.status === "active") {
          setMethod(data);
          stopPolling();
          toast.success(t("saved"));
        }
      } catch {
        // transient — keep polling
      }
    }, POLL_INTERVAL_MS);
  }, [claimAndFetch, stopPolling, t]);

  const handleAddCard = async () => {
    setStarting(true);
    try {
      const checkoutUrl = await createSetupSession();
      if (!checkoutUrl) throw new Error("No checkout URL returned");
      const tab = window.open(checkoutUrl, "_blank");
      if (!tab) {
        // popup blocked — fall back to same-tab navigation
        window.location.href = checkoutUrl;
        return;
      }
      startPolling();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || t("setupFailed"));
      } else {
        toast.error(t("setupFailed"));
      }
    } finally {
      setStarting(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await removePaymentMethod();
      toast.success(t("removed"));
      setConfirmRemove(false);
      setMethod(null);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.error || t("removeFailed"));
      } else {
        toast.error(t("removeFailed"));
      }
    } finally {
      setRemoving(false);
    }
  };

  const hasCard = method?.status === "active";

  return (
    <div className="bg-surface-inset rounded-brand p-6 border border-surface-line">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-brand bg-brand-subtle flex items-center justify-center text-brand-text">
            <Icon icon="mdi:credit-card-outline" width={22} />
          </div>
          <div>
            <p className="text-xs text-content-subtle font-bold uppercase tracking-tight">
              {t("title")}
            </p>
            {loading ? (
              <p className="text-sm text-content-subtle animate-pulse">{t("loading")}</p>
            ) : hasCard ? (
              <p className="text-base font-semibold text-content capitalize" dir="ltr">
                {method?.card_brand || t("cardFallback")} •••• {method?.last4 || "····"}
              </p>
            ) : awaitingCard ? (
              <p className="text-sm font-semibold text-brand-text animate-pulse">
                {t("waiting")}
              </p>
            ) : (
              <p className="text-sm font-semibold text-warning-text">
                {t("noCard")}
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {awaitingCard ? (
            <Button variant="secondary" size="md" onClick={stopPolling}>
              {t("cancel")}
            </Button>
          ) : (
            <Button
              size="md"
              loading={starting}
              onClick={handleAddCard}
            >
              {hasCard ? t("replace") : t("add")}
            </Button>
          )}
          {hasCard && !awaitingCard && (
            <Button
              variant="secondary"
              size="md"
              onClick={() => setConfirmRemove(true)}
              className="border-danger-line text-danger-text hover:bg-danger-subtle"
            >
              {t("remove")}
            </Button>
          )}
        </div>
      </div>

      <p className="text-[11px] text-content-subtle mt-3">
        {awaitingCard
          ? t("waitingHint")
          : t("storedHint")}
      </p>

      <Modal
        title={t("removeTitle")}
        open={confirmRemove}
        onCancel={() => setConfirmRemove(false)}
        onOk={handleRemove}
        okText={t("removeConfirm")}
        cancelText={t("cancel")}
        okButtonProps={{ danger: true, loading: removing }}
      >
        <p>
          {t("removeBody")}
        </p>
      </Modal>
    </div>
  );
}
