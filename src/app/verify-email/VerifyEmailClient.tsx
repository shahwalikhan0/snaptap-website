"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import { useLocale, useTranslations } from "next-intl";
import { AuthHeading, AuthLayout } from "../app/components/auth/AuthLayout";
import { ButtonLink, Spinner } from "../app/components/ui";
import { verifyEmailToken } from "./services/verifyEmailApi";

const REDIRECT_MS = 3000;

/**
 * The link in the sign-up email lands here. It used to be its own design: an
 * indigo gradient, an indigo button and hand-drawn SVG icons, none of them
 * SnapTap's colours. It now sits in the same frame as sign-in and sign-up,
 * which is where the person came from and where they're going next.
 */
export default function VerifyEmail() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const t = useTranslations("auth");
  // Server messages are English; outside English the translated line is used.
  const en = useLocale() === "en";

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage(t("verifyEmail.incomplete"));
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    verifyEmailToken(token)
      .then((data) => {
        if (data.success) {
          setStatus("success");
          setMessage(en ? data.message || "" : "");
          timer = setTimeout(() => router.push("/app/login"), REDIRECT_MS);
        } else {
          setStatus("error");
          setMessage((en && data.error) || t("verifyEmail.didntWork"));
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage(t("verifyEmail.checkFailed"));
      });
    return () => clearTimeout(timer);
    // Runs once per token: a verification token is single-use, so re-running
    // on a language switch would turn a success into "link didn't work".
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, router]);

  return (
    <AuthLayout
      switchTo={{ prompt: t("switch.alreadyVerified"), label: t("switch.signIn"), href: "/app/login" }}
    >
      {status === "loading" && (
        <div className="flex flex-col items-center py-8 text-center" aria-live="polite">
          <Spinner size="lg" label={null} />
          <p className="mt-4 text-content-muted">{t("verifyEmail.checking")}</p>
        </div>
      )}

      {status === "success" && (
        <div aria-live="polite">
          <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-success-subtle text-success">
            <Icon icon="solar:check-circle-bold" width={28} />
          </div>
          <AuthHeading title={t("verifyEmail.successTitle")}>
            {message || t("verifyEmail.canSignIn")} {t("verifyEmail.taking")}
          </AuthHeading>
          <ButtonLink href="/app/login" fullWidth>
            {t("verifyEmail.signInNow")}
          </ButtonLink>
        </div>
      )}

      {status === "error" && (
        <div aria-live="polite">
          <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-danger-subtle text-danger">
            <Icon icon="solar:danger-circle-bold" width={28} />
          </div>
          <AuthHeading title={t("verifyEmail.errorTitle")}>
            {message} {t("verifyEmail.expired")}
          </AuthHeading>
          <ButtonLink href="/app/login" fullWidth>
            {t("verifyEmail.goToSignIn")}
          </ButtonLink>
        </div>
      )}
    </AuthLayout>
  );
}
