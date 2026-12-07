"use client";

import React from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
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
                You already have an account
              </p>
              <p className="mt-1 text-sm leading-relaxed text-content-muted">
                <span className="font-medium text-content">{email}</span> is already
                registered and verified. Sign in with it instead — no new
                account was created.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <Link href="/app/login" className={linkClass}>
                  Sign in
                </Link>
                <Link href="/app/forgot-password" className={linkClass}>
                  Reset your password
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-content">
                {variant === "unverified-resent"
                  ? "We've sent a new verification link"
                  : "A verification link is already on its way"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-content-muted">
                {variant === "unverified-resent" ? (
                  <>
                    You started signing up with{" "}
                    <span className="font-medium text-content">{email}</span> before but
                    never confirmed it. We&apos;ve sent a new verification link
                    to that address — check your inbox.
                  </>
                ) : (
                  <>
                    You started signing up with{" "}
                    <span className="font-medium text-content">{email}</span> before but
                    never confirmed it. A link was sent very recently, so we
                    didn&apos;t send another — check your inbox and spam folder.
                  </>
                )}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-content-muted">
                <span className="font-medium text-content">
                  No new account was created
                </span>{" "}
                and the details you just entered were not saved — your original
                signup is the one waiting to be verified. If you don&apos;t
                remember the password from that first attempt, you can{" "}
                <Link href="/app/forgot-password" className={linkClass}>
                  reset it
                </Link>{" "}
                once your email is verified.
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
                  {isCoolingDown ? `Resend in ${secondsLeft}s` : "Resend link"}
                </Button>
                <Link href="/app/login" className={linkClass}>
                  Go to sign in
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
            className="mt-2 -ml-3"
          >
            Dismiss
          </Button>
        </div>
      </div>
    </div>
  );
};
