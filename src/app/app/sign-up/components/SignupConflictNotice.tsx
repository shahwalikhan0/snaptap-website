"use client";

import React from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { Button } from "@/app/app/components/ui";

export type SignupConflictVariant =
  /** A usable, verified account already owns this email. */
  | "existing-verified"
  /** Unverified account existed — the server just mailed a fresh link. */
  | "unverified-resent"
  /** Unverified account existed — a link went out very recently (cooldown). */
  | "unverified-cooldown";

export interface SignupConflictNoticeProps {
  variant: SignupConflictVariant;
  /** The email the user typed — the address the link was sent to. */
  email: string;
  /** The backend's own error string, shown as supporting detail. */
  serverMessage: string | null;
  resending: boolean;
  isCoolingDown: boolean;
  secondsLeft: number;
  onResend: () => void;
  onDismiss: () => void;
}

const linkClass =
  "font-medium text-brand-text hover:underline underline-offset-4";

/**
 * Panel shown when `POST /brand/create` returns 409 for an email that is
 * already taken. Which flags came back decides which of the three stories we
 * tell. In every unverified case **no account was created by this request**,
 * so the details the user just typed were not saved.
 */
export const SignupConflictNotice = ({
  variant,
  email,
  serverMessage,
  resending,
  isCoolingDown,
  secondsLeft,
  onResend,
  onDismiss,
}: SignupConflictNoticeProps) => {
  const verified = variant === "existing-verified";
  const t = useTranslations("auth");
  const strong = (chunks: React.ReactNode) => (
    <span className="font-medium text-content">{chunks}</span>
  );

  return (
    <div
      role="alert"
      className={`mb-6 rounded-brand border p-4 ${
        verified
          ? "border-info-line bg-info-subtle"
          : "border-warning-line bg-warning-subtle"
      }`}
    >
      <div className="flex items-start gap-3">
        <Icon
          icon={verified ? "solar:user-check-linear" : "solar:letter-unread-linear"}
          className={`mt-0.5 shrink-0 ${
            verified ? "text-info-text" : "text-warning-text"
          }`}
          width={20}
        />
        <div className="min-w-0 flex-1">
          {verified ? (
            <>
              <p className="text-sm font-semibold text-content">
                {t("conflict.existingTitle")}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-content-muted">
                {t.rich("conflict.existingBody", { email, strong })}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <Link href="/app/login" className={linkClass}>
                  {t("conflict.signIn")}
                </Link>
                <Link href="/app/forgot-password" className={linkClass}>
                  {t("conflict.resetPassword")}
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-content">
                {variant === "unverified-resent"
                  ? t("conflict.resentTitle")
                  : t("conflict.cooldownTitle")}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-content-muted">
                {variant === "unverified-resent"
                  ? t.rich("conflict.resentBody", { email, strong })
                  : t.rich("conflict.cooldownBody", { email, strong })}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-content-muted">
                {t.rich("conflict.notSaved", {
                  strong,
                  link: (chunks) => (
                    <Link href="/app/forgot-password" className={linkClass}>
                      {chunks}
                    </Link>
                  ),
                })}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={onResend}
                  loading={resending}
                  disabled={isCoolingDown}
                >
                  {isCoolingDown
                    ? t("resend.resendIn", { seconds: secondsLeft })
                    : t("resend.resendLink")}
                </Button>
                <Link href="/app/login" className={linkClass}>
                  {t("conflict.goToSignIn")}
                </Link>
              </div>
            </>
          )}

          {serverMessage && (
            <p className="mt-3 text-xs text-content-subtle">{serverMessage}</p>
          )}

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onDismiss}
            className="mt-2 -ms-3"
          >
            {t("conflict.dismiss")}
          </Button>
        </div>
      </div>
    </div>
  );
};
