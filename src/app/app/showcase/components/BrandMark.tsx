"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/app/utils/cn";
import type { ShowcaseBrand } from "../types";

/** First letters of the first two words — "Acme Supply Co" → "AS". */
const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/**
 * The brand's logo, or its initials on the brand fill when it has none (or
 * the URL is dead).
 *
 * Not `Avatar`: that crops to fill a circle, which suits a face and cuts a
 * wordmark. A logo is shown whole (`object-contain`) on white in a rounded
 * square, the way marketplaces show a store's mark — white in both themes,
 * since most logos are drawn for a light background.
 */
export function BrandMark({ brand, className }: { brand: ShowcaseBrand; className?: string }) {
  const t = useTranslations("showcase");
  const [failed, setFailed] = useState(false);
  const showLogo = !!brand.logo_url && !failed;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-brand font-bold",
        showLogo
          ? "border border-surface-line bg-white"
          : "bg-brand text-content-on-brand",
        className,
      )}
    >
      {showLogo ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote CDN image
        <img
          src={brand.logo_url ?? undefined}
          alt={t("logoAlt", { brand: brand.name })}
          onError={() => setFailed(true)}
          className="size-full object-contain p-[12%]"
        />
      ) : (
        <span aria-hidden>{initialsOf(brand.name)}</span>
      )}
    </span>
  );
}
