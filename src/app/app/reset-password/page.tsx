"use client";

import React, { Suspense, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { Form, Input } from "antd";
import { useLocale, useTranslations } from "next-intl";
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
  const t = useTranslations("auth");
  const en = useLocale() === "en";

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
      toast.error(t("reset.fullCode"));
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(email, otpValue);
      toast.success(t("reset.verified"));
      onVerified();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error(t("errors.serverUnreachable"));
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error(t("reset.verifyFailed"));
        }
      } else {
        toast.error(t("reset.verifyFailed"));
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
      toast.error(t("reset.noEmail"));
      return;
    }

    setResending(true);
    try {
      await sendForgotPasswordEmail(email);
      // The previous code is now invalid — clear the boxes and refocus.
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
      start();
      toast.success(t("reset.codeOnItsWay"));
    } catch (err: unknown) {
      const cooldown = readCooldown(err);
      if (cooldown.isCooldown) {
        start(cooldown.retryAfterSeconds ?? undefined);
        toast.info((en && cooldown.message) || t("reset.codeRecent"));
      } else if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error(t("errors.serverUnreachable"));
        } else {
          toast.error(err.response?.data?.error || t("errors.resendCodeFailed"));
        }
      } else {
        toast.error(t("errors.resendCodeFailed"));
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <p className="mb-2 text-sm font-medium text-content-subtle">{t("reset.step1")}</p>
      <AuthHeading title={t("reset.checkEmail")}>
        {email
          ? t.rich("reset.enterCodeSentTo", {
              email,
              strong: (chunks) => <span className="font-medium text-content">{chunks}</span>,
            })
          : t("reset.enterCode")}
      </AuthHeading>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-content">{t("reset.codeLegend")}</legend>
        {/* Codes read left to right in every language, so digit 1 stays on
            the left in Arabic too. */}
        <div dir="ltr" className="flex justify-between gap-2" onPaste={handleOtpPaste}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={t("reset.digitAria", { n: index + 1 })}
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
        <p className="mt-2 text-xs text-content-subtle">{t("reset.expires")}</p>
      </fieldset>

      <Button type="button" fullWidth loading={loading} onClick={handleVerify} className="mt-6">
        {t("reset.verify")}
      </Button>

      <div className="mt-6 space-y-2 text-sm text-content-muted">
        <p>
          {t("reset.didntGet")}{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || isCoolingDown}
            className="font-medium text-brand-text hover:underline underline-offset-4 disabled:cursor-not-allowed disabled:text-content-subtle disabled:no-underline"
          >
            {isCoolingDown
              ? t("reset.resendIn", { seconds: secondsLeft })
              : resending
                ? t("reset.sending")
                : t("reset.resendCode")}
          </button>
        </p>
        <p>
          {t("reset.wrongAddress")}{" "}
          <button
            type="button"
            onClick={() => router.push("/app/forgot-password")}
            className="font-medium text-brand-text hover:underline underline-offset-4"
          >
            {t("reset.differentEmail")}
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
  const t = useTranslations("auth");

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      await resetPassword(email, otp.join(""), values.newPassword);

      toast.success(t("reset.success"), {
        autoClose: 3000,
      });
      setTimeout(() => router.push("/app/login"), 2500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error(t("errors.serverUnreachable"));
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error(t("errors.generic"));
        }
      } else if (err instanceof Error && err.name !== "ValidationError") {
        toast.error(t("errors.generic"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <p className="mb-2 text-sm font-medium text-content-subtle">{t("reset.step2")}</p>
      <AuthHeading title={t("reset.newTitle")}>{t("reset.newSubtitle")}</AuthHeading>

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
          label={t("reset.newPassword")}
          extra={t("reset.newPasswordHint")}
          rules={[
            { required: true, message: t("reset.newPasswordRequired") },
            { min: 6, message: t("validation.minPassword") },
          ]}
        >
          <Input.Password size="large" dir="ltr" autoComplete="new-password" autoFocus />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label={t("reset.confirm")}
          dependencies={["newPassword"]}
          rules={[
            { required: true, message: t("reset.confirmRequired") },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("newPassword") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error(t("reset.mismatch")));
              },
            }),
          ]}
        >
          <Input.Password size="large" dir="ltr" autoComplete="new-password" />
        </Form.Item>

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          {t("reset.submit")}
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
  const t = useTranslations("auth.switch");

  return (
    <AuthLayout switchTo={{ prompt: t("remembered"), label: t("signIn"), href: "/app/login" }}>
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
