"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { Form, Input } from "antd";
import { useLocale, useTranslations } from "next-intl";
import { useAdmin } from "../../hooks/useAdminContext";
import { toast } from "@/app/utils/toast";
import {
  loginBrand,
  fetchBrandDetail,
  fetchBillingGateStatus,
  resendVerificationLink,
  isVerificationRequiredError,
} from "./services/loginApi";
import type { LoginPayload } from "./services/loginApi";
import { VerifyEmailNotice } from "./components/VerifyEmailNotice";
import { useResendCooldown } from "@/app/hooks/useResendCooldown";
import { readCooldown } from "@/app/utils/resend";

import { AuthHeading, AuthLayout } from "../components/auth/AuthLayout";
import { Button } from "@/app/app/components/ui";

// Keyed by billing_status → auth.login.gate.<reason> in the messages.
const GATE_REASONS = new Set([
  "no_payment_method",
  "delinquent",
  "past_due",
  "trial_expired",
  "pending_activation",
]);

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const isLoggingIn = useRef(false);
  const [form] = Form.useForm();
  const t = useTranslations("auth");
  // Server messages are English; outside English the translated line is used.
  const en = useLocale() === "en";

  // ── Unverified-email state ────────────────────────────────────────────────
  // Set when login answers 401 { requiresVerification: true }. The panel is
  // persistent (not a toast) because the user needs the resend button.
  const [unverifiedIdentifier, setUnverifiedIdentifier] = useState<
    string | null
  >(null);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [cooldownMessage, setCooldownMessage] = useState<string | null>(null);
  const { secondsLeft, isCoolingDown, start, reset } = useResendCooldown();
  const { isLoggedIn, setToken, setBrand, setAdmin } = useAdmin();
  const router = useRouter();

  useEffect(() => {
    if (isLoggedIn && !isLoggingIn.current) {
      const searchParams = new URLSearchParams(window.location.search);
      const redirectUrl = searchParams.get("redirect");
      router.replace(redirectUrl || "/");
    }
  }, [isLoggedIn, router]);

  const loadBrandDetail = async (id: number, authToken: string | null) => {
    try {
      if (!id || !authToken) return;

      const data = await fetchBrandDetail(authToken);
      if (data?.id) {
        setBrand(data);
      }
    } catch (error: unknown) {
      console.error("Error fetching brand:", error);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedIdentifier || resending || isCoolingDown) return;

    setResending(true);
    try {
      const data = await resendVerificationLink(unverifiedIdentifier);
      // The 200 body is identical whether or not an email actually went out
      // (anti-enumeration) — show the server's message and infer nothing.
      setCooldownMessage(null);
      setResendMessage((en && data?.message) || t("login.resendSent"));
      start();
      toast.success(t("resend.linkOnItsWay"));
    } catch (err: unknown) {
      const cooldown = readCooldown(err);
      if (cooldown.isCooldown) {
        start(cooldown.retryAfterSeconds ?? undefined);
        setResendMessage(null);
        setCooldownMessage((en && cooldown.message) || t("login.verificationRecent"));
      } else if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error(t("errors.serverUnreachable"));
        } else {
          toast.error(err.response?.data?.error || t("errors.resendLinkFailed"));
        }
      } else {
        toast.error(t("errors.resendLinkFailed"));
      }
    } finally {
      setResending(false);
    }
  };

  const dismissVerificationNotice = () => {
    setUnverifiedIdentifier(null);
    setResendMessage(null);
    setCooldownMessage(null);
    reset();
  };

  const handleLogin = async (values: LoginPayload) => {
    const { username, password } = values;
    try {
      isLoggingIn.current = true;
      setUnverifiedIdentifier(null);
      setResendMessage(null);
      setCooldownMessage(null);
      setLoading(true);

      const responseData = await loginBrand({ username, password });

      const { brand, accessToken, error } = responseData;

      if (error) {
        toast.error(error || t("login.failed"));
        return;
      }

      if (brand?.id && accessToken) {
        setAdmin(brand);
        setToken(accessToken);
        toast.success(t("login.welcome", { name: brand.name || brand.username }));
        loadBrandDetail(brand.id, accessToken);

        if (
          brand.account_status === "deactivated" ||
          brand.account_status === "pending_deletion"
        ) {
          router.replace("/app/reactivate");
        } else {
          const gate = await fetchBillingGateStatus(brand.id, accessToken);
          if (gate.requires_action) {
            // `trialing` never reaches here — the server leaves requires_action
            // false for it on purpose, because locking someone out of their own
            // free trial is the whole point of a trial missed.
            const reason = gate.reason ?? "";
            const msg = GATE_REASONS.has(reason)
              ? t(`login.gate.${reason}`)
              : (en && gate.message) || t("login.gate.fallback");
            router.replace(
              `/app/subscription-page?alert=${encodeURIComponent(msg)}`,
            );
            return;
          }

          const searchParams = new URLSearchParams(window.location.search);
          const redirectUrl = searchParams.get("redirect");
          router.replace(redirectUrl || "/app/inventory");
        }
      } else {
        toast.error(t("login.invalid"));
      }
    } catch (err: unknown) {
      // 401 + requiresVerification: the account exists but was never verified.
      // Show the persistent panel instead of a disappearing toast — the user
      // needs the resend button that lives in it.
      if (isVerificationRequiredError(err)) {
        setUnverifiedIdentifier(username);
        reset();
        return;
      }

      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error(t("errors.serverUnreachable"));
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error(t("login.failedRetry"));
        }
      } else {
        toast.error(t("login.failedRetry"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      switchTo={{ prompt: t("switch.newHere"), label: t("switch.startTrial"), href: "/app/sign-up" }}
    >
      <AuthHeading title={t("login.title")}>{t("login.subtitle")}</AuthHeading>

      {unverifiedIdentifier && (
        <VerifyEmailNotice
          identifier={unverifiedIdentifier}
          sentMessage={resendMessage}
          cooldownMessage={cooldownMessage}
          resending={resending}
          isCoolingDown={isCoolingDown}
          secondsLeft={secondsLeft}
          onResend={handleResendVerification}
          onDismiss={dismissVerificationNotice}
        />
      )}

      <Form
        form={form}
        name="login"
        layout="vertical"
        onFinish={handleLogin}
        requiredMark={false}
      >
        <Form.Item
          name="username"
          label={t("login.identifier")}
          rules={[{ required: true, message: t("login.identifierRequired") }]}
        >
          <Input
            size="large"
            dir="ltr"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
          />
        </Form.Item>

        {/* The reset link sits on the label row, where people look for it
            when the password is the thing they've forgotten. */}
        <div className="mb-2 flex items-baseline justify-between">
          <label htmlFor="login_password" className="text-sm font-medium text-content">
            {t("login.password")}
          </label>
          <Link
            href="/app/forgot-password"
            className="text-sm font-medium text-brand-text hover:underline underline-offset-4"
          >
            {t("login.forgot")}
          </Link>
        </div>
        <Form.Item
          name="password"
          rules={[{ required: true, message: t("login.passwordRequired") }]}
        >
          <Input.Password size="large" dir="ltr" autoComplete="current-password" />
        </Form.Item>

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          {t("login.submit")}
        </Button>
      </Form>

      <p className="mt-8 text-center text-sm text-content-muted">
        {t("login.noAccount")}{" "}
        <Link href="/app/sign-up" className="font-medium text-brand-text hover:underline underline-offset-4">
          {t("login.startTrialLink")}
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
