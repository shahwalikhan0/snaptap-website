import { Icon } from "@iconify/react";
import { Button } from "@/app/app/components/ui";
import type { ShowcaseErrorKind } from "../types";

const COPY: Record<ShowcaseErrorKind, { icon: string; title: string; body: string }> = {
  unavailable: {
    icon: "solar:shop-2-linear",
    title: "This showcase is taking a break",
    body: "It isn't available right now. Check back soon.",
  },
  "not-found": {
    icon: "solar:map-point-search-linear",
    title: "Showcase not found",
    body: "The link may be mistyped, or the brand may have moved.",
  },
  network: {
    icon: "solar:wi-fi-router-minimalistic-linear",
    title: "Couldn't load this showcase",
    body: "Check your connection and try again.",
  },
};

interface ShowcaseStatusProps {
  kind: ShowcaseErrorKind;
  onRetry: () => void;
}

/** Full-page error, worded for a shopper rather than for a developer. */
export function ShowcaseStatus({ kind, onRetry }: ShowcaseStatusProps) {
  const copy = COPY[kind];
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="max-w-sm text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-surface-inset text-content-muted">
          <Icon icon={copy.icon} width={30} />
        </div>
        <h1 className="text-title font-bold text-content">{copy.title}</h1>
        <p className="mt-2 text-content-muted">{copy.body}</p>
        {kind === "network" && (
          <Button variant="secondary" size="md" onClick={onRetry} className="mt-6">
            <Icon icon="solar:restart-linear" width={17} />
            Try again
          </Button>
        )}
      </div>
    </div>
  );
}
