"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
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

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("This verification link is incomplete.");
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    verifyEmailToken(token)
      .then((data) => {
        if (data.success) {
          setStatus("success");
          setMessage(data.message || "");
          timer = setTimeout(() => router.push("/app/login"), REDIRECT_MS);
        } else {
          setStatus("error");
          setMessage(data.error || "This link didn't work.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("We couldn't check this link. Try again in a moment.");
      });
    return () => clearTimeout(timer);
  }, [token, router]);

  return (
    <AuthLayout switchTo={{ prompt: "Already verified?", label: "Sign in", href: "/app/login" }}>
      {status === "loading" && (
        <div className="flex flex-col items-center py-8 text-center" aria-live="polite">
          <Spinner size="lg" label={null} />
          <p className="mt-4 text-content-muted">Checking your verification link…</p>
        </div>
      )}

      {status === "success" && (
        <div aria-live="polite">
          <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-success-subtle text-success">
            <Icon icon="solar:check-circle-bold" width={28} />
          </div>
          <AuthHeading title="Your email is verified">
            {message || "You can sign in now."} Taking you to sign in…
          </AuthHeading>
          <ButtonLink href="/app/login" fullWidth>
            Sign in now
          </ButtonLink>
        </div>
      )}

      {status === "error" && (
        <div aria-live="polite">
          <div className="mb-6 flex size-12 items-center justify-center rounded-full bg-danger-subtle text-danger">
            <Icon icon="solar:danger-circle-bold" width={28} />
          </div>
          <AuthHeading title="We couldn't verify your email">
            {message} Links expire, so if this one is old, sign in and we&apos;ll
            help you get a new one.
          </AuthHeading>
          <ButtonLink href="/app/login" fullWidth>
            Go to sign in
          </ButtonLink>
        </div>
      )}
    </AuthLayout>
  );
}
