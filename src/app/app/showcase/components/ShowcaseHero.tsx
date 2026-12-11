"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";
import { Skeleton } from "@/app/app/components/ui";
import type { ShowcaseBrand } from "../types";
import { BrandMark } from "./BrandMark";

interface ShowcaseHeroProps {
  brand: ShowcaseBrand | null;
  /** Products in the whole showcase, not in the current filter. */
  productCount: number | null;
  loading: boolean;
}

/**
 * The store's header: the brand's own logo, name and description, then what
 * to do here.
 *
 * It used to open with a decorative cover band, 112px on a phone and 160px on
 * a laptop, and show initials although brands have a logo. Most visitors land
 * here from a QR code on a phone, so the band pushed the first products below
 * the fold for decoration. Now the logo and the brand's own words do the
 * identity, and products start in the first screen.
 */
export function ShowcaseHero({ brand, productCount, loading }: ShowcaseHeroProps) {
  const t = useTranslations("showcase.hero");
  const fmt = useFormat();
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const description = brand?.description?.trim() || "";

  // "More" only when the clamp is actually hiding text, which depends on the
  // width: the same description is one line on a laptop and four on a phone.
  useLayoutEffect(() => {
    const el = descriptionRef.current;
    if (!el || expanded) return;
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [description, expanded]);

  return (
    <section className="border-b border-surface-line bg-surface-card">
      <div className="mx-auto flex w-full max-w-7xl items-start gap-4 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:px-8">
        {loading || !brand ? (
          <Skeleton className="size-14 shrink-0 rounded-brand sm:size-20" />
        ) : (
          <BrandMark brand={brand} className="size-14 text-lg sm:size-20 sm:text-2xl" />
        )}

        <div className="min-w-0 flex-1">
          {loading || !brand ? (
            <>
              <Skeleton className="h-8 w-48" />
              <Skeleton className="mt-3 h-4 w-72 max-w-full" />
            </>
          ) : (
            <>
              <h1 className="text-title font-bold text-content sm:text-heading">{brand.name}</h1>
              {description && (
                <div className="mt-1.5 max-w-2xl text-sm leading-relaxed text-content-muted sm:text-base">
                  <p ref={descriptionRef} className={expanded ? undefined : "line-clamp-2"}>
                    {description}
                  </p>
                  {(overflows || expanded) && (
                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      aria-expanded={expanded}
                      className="mt-1 text-sm font-semibold text-content underline underline-offset-4 hover:text-content-muted"
                    >
                      {expanded ? t("less") : t("more")}
                    </button>
                  )}
                </div>
              )}
              <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-content-muted">
                {productCount !== null && (
                  <>
                    <span className="font-medium text-content">
                      {t("productCount", { count: productCount, n: fmt.number(productCount) })}
                    </span>
                    {/* On one line only; on a phone the hint wraps to its own row. */}
                    <span aria-hidden className="hidden sm:inline">·</span>
                  </>
                )}
                <span className="inline-flex basis-full items-center gap-1.5 sm:basis-auto">
                  <Icon icon="solar:box-linear" width={16} className="text-brand-text" />
                  {t("tapHint")}
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
