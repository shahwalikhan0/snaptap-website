"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { Button } from "@/app/app/components/ui";
import type { ShowcaseErrorKind } from "../types";

/** Copy lives under `showcase.status.<kind>`. */
const ICON: Record<ShowcaseErrorKind, string> = {
  unavailable: "solar:shop-2-linear",
  "not-found": "solar:map-point-search-linear",
  network: "solar:wi-fi-router-minimalistic-linear",
};

interface ShowcaseStatusProps {
  kind: ShowcaseErrorKind;
  onRetry: () => void;
}

/** Full-page error, worded for a shopper rather than for a developer. */
export function ShowcaseStatus({ kind, onRetry }: ShowcaseStatusProps) {
  const t = useTranslations("showcase.status");
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-surface-inset text-content-muted">
          <Icon icon={ICON[kind]} width={30} />
        </div>
        <h1 className="text-title font-bold text-content">{t(`${kind}.title`)}</h1>
        <p className="mt-2 text-content-muted">{t(`${kind}.body`)}</p>
        {kind === "network" && (
          <Button variant="secondary" size="md" onClick={onRetry} className="mt-6">
            <Icon icon="solar:restart-linear" width={17} />
            {t("tryAgain")}
          </Button>
        )}
      </div>
    </div>
  );
}
