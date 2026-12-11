"use client";

import React from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { Button } from "@/app/app/components/ui";

export interface VerifyEmailNoticeProps {
  /** The username the user typed — sent as the resend `identifier`. */
  identifier: string;
  /** Generic message from the resend response, once one has come back. */
  sentMessage: string | null;
  /** Server note explaining why a resend was refused (429 cooldown). */
  cooldownMessage: string | null;
  resending: boolean;
  isCoolingDown: boolean;
  secondsLeft: number;
  onResend: () => void;
  onDismiss: () => void;
}

/**
 * Persistent inline panel shown when `POST /brand/login` answers
 * `401 { requiresVerification: true }` — the account exists but its email was
 * never confirmed. The backend does not return the email address, so we can
 * only refer to "the email on the account".
 */
export const VerifyEmailNotice = ({
  identifier,
  sentMessage,
  cooldownMessage,
  resending,
  isCoolingDown,
  secondsLeft,
  onResend,
  onDismiss,
}: VerifyEmailNoticeProps) => {
  const t = useTranslations("auth");
  return (
  <div
    role="alert"
    className="mb-6 rounded-brand border border-warning-line bg-warning-subtle p-4"
  >
    <div className="flex items-start gap-3">
      <Icon
        icon="solar:letter-unread-linear"
        className="mt-0.5 shrink-0 text-warning-text"
        width={20}
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-content">
          {t("verifyNotice.title")}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-content-muted">
          {t.rich("verifyNotice.body", {
            identifier,
            strong: (chunks) => <span className="font-medium text-content">{chunks}</span>,
          })}
        </p>

        {sentMessage && (
          <p className="mt-2 text-sm font-medium text-success-text">
            {sentMessage}
          </p>
        )}
        {cooldownMessage && !sentMessage && (
          <p className="mt-2 text-sm font-medium text-warning-text">
            {cooldownMessage}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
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
          <Button type="button" size="sm" variant="ghost" onClick={onDismiss}>
            {t("verifyNotice.dismiss")}
          </Button>
        </div>

        <p className="mt-3 text-xs text-content-subtle">
          {t("verifyNotice.spam")}
        </p>
      </div>
    </div>
  </div>
);
};
