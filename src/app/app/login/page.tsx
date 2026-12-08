"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { Form, Input } from "antd";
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

// Keyed by billing_status. Module level so it is not rebuilt per login.
const GATE_MESSAGES: Record<string, string> = {
  no_payment_method:
    "Add a payment method so your renewal can be charged automatically.",
  delinquent:
    "We could not collect your last payment and your products are paused. Please update your card.",
  past_due:
    "Your last payment failed. We'll retry automatically, or you can update your card now.",
  trial_expired:
    "Your free trial has ended. Choose a plan to make your products visible to customers again.",
  pending_activation:
    "Your card was declined, so your subscription hasn't started. Try a different card.",
};

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const isLoggingIn = useRef(false);
  const [form] = Form.useForm();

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
      setResendMessage(
        data?.message ||
          "If that account needs verifying, a new link is on its way.",
      );
      start();
      toast.success("A new verification link is on its way.");
    } catch (err: unknown) {
      const cooldown = readCooldown(err);
      if (cooldown.isCooldown) {
        start(cooldown.retryAfterSeconds ?? undefined);
        setResendMessage(null);
        setCooldownMessage(
          cooldown.message ||
            "A verification link was sent very recently. Check your inbox and spam folder.",
        );
      } else if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error("Server unreachable. Check your connection.");
        } else {
          toast.error(
            err.response?.data?.error ||
              "Could not resend the link. Please try again.",
          );
        }
      } else {
        toast.error("Could not resend the link. Please try again.");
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
        toast.error(error || "Login failed");
        return;
      }

      if (brand?.id && accessToken) {
        setAdmin(brand);
        setToken(accessToken);
        toast.success(`Welcome back, ${brand.name || brand.username}!`);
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
            const msg =
              GATE_MESSAGES[gate.reason ?? ""] ||
              gate.message ||
              "Your subscription requires attention. Please update your plan or billing details.";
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
        toast.error("Invalid username or email, or password.");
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
          toast.error("Server unreachable. Check your connection.");
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error("Login failed. Please try again.");
        }
      } else {
        toast.error("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      switchTo={{ prompt: "New to SnapTap?", label: "Start free trial", href: "/app/sign-up" }}
    >
      <AuthHeading title="Sign in to SnapTap">
        Welcome back. Pick up where you left off with your products.
      </AuthHeading>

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
          label="Email or username"
          rules={[{ required: true, message: "Enter your email or username." }]}
        >
          <Input
            size="large"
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
            Password
          </label>
          <Link
            href="/app/forgot-password"
            className="text-sm font-medium text-brand-text hover:underline underline-offset-4"
          >
            Forgot password?
          </Link>
        </div>
        <Form.Item
          name="password"
          rules={[{ required: true, message: "Enter your password." }]}
        >
          <Input.Password size="large" autoComplete="current-password" />
        </Form.Item>

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          Sign in
        </Button>
      </Form>

      <p className="mt-8 text-center text-sm text-content-muted">
        Don&apos;t have an account?{" "}
        <Link href="/app/sign-up" className="font-medium text-brand-text hover:underline underline-offset-4">
          Start your free trial
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
