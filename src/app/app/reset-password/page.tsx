"use client";

import React, { Suspense, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { Form, Input } from "antd";
import { toast } from "@/app/utils/toast";
import {
  verifyOtp,
  resetPassword,
  sendForgotPasswordEmail,
} from "./services/resetPasswordApi";
import { useResendCooldown } from "@/app/hooks/useResendCooldown";
import { readCooldown } from "@/app/utils/resend";

import { Button, SpinnerBlock } from "@/app/app/components/ui";
import { AuthHeading, AuthLayout } from "../components/auth/AuthLayout";

// ─── Step 1: OTP Verification ────────────────────────────────────────────────
const VerifyOtpStep = ({
  email,
  otp,
  setOtp,
  onVerified,
}: {
  email: string;
  otp: string[];
  setOtp: (v: string[]) => void;
  onVerified: () => void;
}) => {
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();
  const { secondsLeft, isCoolingDown, start } = useResendCooldown();

  const handleOtpChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "");
    // iOS and Android fill a one-time code into the focused box all at once.
    // Keeping only the last digit (as this did) threw the rest away, so
    // autofill never worked: spread it across the boxes instead.
    if (digits.length > 1) {
      const newOtp = [...otp];
      digits
        .slice(0, 6 - index)
        .split("")
        .forEach((d, i) => (newOtp[index + i] = d));
      setOtp(newOtp);
      inputRefs.current[Math.min(index + digits.length, 5)]?.focus();
      return;
    }
    const newOtp = [...otp];
    newOtp[index] = digits;
    setOtp(newOtp);
    if (digits && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(""));
      inputRefs.current[5]?.focus();
    }
    e.preventDefault();
  };

  const handleVerify = async () => {
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      toast.error("Please enter the full 6-digit code.");
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(email, otpValue);
      toast.success("Code verified! Now set your new password.");
      onVerified();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error("Server unreachable. Check your connection.");
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error("Verification failed. Please try again.");
        }
      } else {
        toast.error("Verification failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Re-send the reset code to the email already in the URL — the user never
   * has to retype it. On a 429 we start the countdown from the server's
   * `retryAfterSeconds` and do NOT claim a code went out.
   */
  const handleResend = async () => {
    if (resending || isCoolingDown) return;

    if (!email) {
      toast.error("We don't know which email to send to. Please start over.");
      return;
    }

    setResending(true);
    try {
      await sendForgotPasswordEmail(email);
      // The previous code is now invalid — clear the boxes and refocus.
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
      start();
      toast.success("A new code is on its way.");
    } catch (err: unknown) {
      const cooldown = readCooldown(err);
      if (cooldown.isCooldown) {
        start(cooldown.retryAfterSeconds ?? undefined);
        toast.info(
          cooldown.message ||
            "A code was sent very recently. Check your inbox and spam folder.",
        );
      } else if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error("Server unreachable. Check your connection.");
        } else {
          toast.error(
            err.response?.data?.error ||
              "Could not resend the code. Please try again.",
          );
        }
      } else {
        toast.error("Could not resend the code. Please try again.");
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <p className="mb-2 text-sm font-medium text-content-subtle">Step 1 of 2</p>
      <AuthHeading title="Check your email">
        {email ? (
          <>
            Enter the 6-digit code we sent to{" "}
            <span className="font-medium text-content">{email}</span>.
          </>
        ) : (
          "Enter the 6-digit code we emailed you."
        )}
      </AuthHeading>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-content">Reset code</legend>
        <div className="flex justify-between gap-2" onPaste={handleOtpPaste}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${index + 1} of 6`}
              autoFocus={index === 0}
              maxLength={index === 0 ? 6 : 1}
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(index, e)}
              onFocus={(e) => e.target.select()}
              className="h-14 w-full min-w-0 max-w-14 rounded-control bg-surface-card text-center text-xl font-semibold tabular-nums text-content caret-brand outline outline-1 -outline-offset-1 outline-surface-line-strong transition-[outline-color,box-shadow] hover:outline-content-disabled focus:outline-brand focus:ring-4 focus:ring-brand/15"
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-content-subtle">The code expires in 15 minutes.</p>
      </fieldset>

      <Button type="button" fullWidth loading={loading} onClick={handleVerify} className="mt-6">
        Verify code
      </Button>

      <div className="mt-6 space-y-2 text-sm text-content-muted">
        <p>
          Didn&apos;t get it?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || isCoolingDown}
            className="font-medium text-brand-text hover:underline underline-offset-4 disabled:cursor-not-allowed disabled:text-content-subtle disabled:no-underline"
          >
            {isCoolingDown
              ? `Resend in ${secondsLeft}s`
              : resending
                ? "Sending…"
                : "Resend code"}
          </button>
        </p>
        <p>
          Wrong address?{" "}
          <button
            type="button"
            onClick={() => router.push("/app/forgot-password")}
            className="font-medium text-brand-text hover:underline underline-offset-4"
          >
            Use a different email
          </button>
        </p>
      </div>
    </>
  );
};

// ─── Step 2: New Password ─────────────────────────────────────────────────────
const NewPasswordStep = ({ email, otp }: { email: string; otp: string[] }) => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const router = useRouter();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      await resetPassword(email, otp.join(""), values.newPassword);

      toast.success("Password reset successful! Redirecting to login...", {
        autoClose: 3000,
      });
      setTimeout(() => router.push("/app/login"), 2500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error("Server unreachable. Check your connection.");
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error("Something went wrong. Please try again.");
        }
      } else if (err instanceof Error && err.name !== "ValidationError") {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <p className="mb-2 text-sm font-medium text-content-subtle">Step 2 of 2</p>
      <AuthHeading title="Choose a new password">
        Your code checked out. Pick a password you haven&apos;t used here
        before.
      </AuthHeading>

      <Form
        form={form}
        name="reset"
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
      >
        {/* Lets password managers file the new password under the right
            account. */}
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
        <Form.Item
          name="newPassword"
          label="New password"
          extra="At least 6 characters."
          rules={[
            { required: true, message: "Enter a new password." },
            { min: 6, message: "Use at least 6 characters." },
          ]}
        >
          <Input.Password size="large" autoComplete="new-password" autoFocus />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm new password"
          dependencies={["newPassword"]}
          rules={[
            { required: true, message: "Enter it once more." },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("newPassword") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error("The passwords don't match."));
              },
            }),
          ]}
        >
          <Input.Password size="large" autoComplete="new-password" />
        </Form.Item>

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          Reset password
        </Button>
      </Form>
    </>
  );
};

// ─── Page shell ──────────────────────────────────────────────────────────────
const ResetPasswordInner = () => {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [step, setStep] = useState<1 | 2>(1);
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);

  return (
    <AuthLayout switchTo={{ prompt: "Remembered it?", label: "Sign in", href: "/app/login" }}>
      {step === 1 ? (
        <VerifyOtpStep
          email={email}
          otp={otp}
          setOtp={setOtp}
          onVerified={() => setStep(2)}
        />
      ) : (
        <NewPasswordStep email={email} otp={otp} />
      )}
    </AuthLayout>
  );
};

const ResetPasswordPage = () => (
  <Suspense
    fallback={<SpinnerBlock className="min-h-dvh" />}
  >
    <ResetPasswordInner />
  </Suspense>
);

export default ResetPasswordPage;
