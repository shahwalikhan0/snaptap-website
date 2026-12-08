import { Suspense } from "react";
import type { Metadata } from "next";
import { Spinner } from "../app/components/ui";
import VerifyEmailClient from "./VerifyEmailClient";

export const metadata: Metadata = {
  title: "Verify your email",
  robots: { index: false },
};

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-surface-card">
          <Spinner size="lg" label="Loading" />
        </div>
      }
    >
      <VerifyEmailClient />
    </Suspense>
  );
}
