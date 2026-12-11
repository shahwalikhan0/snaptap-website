"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { SITE_URL } from "@/app/utils/site";

/**
 * A quiet "powered by" strip. The visitor came for the brand's products, not
 * for SnapTap, so this stays one line on the page's own surface instead of
 * the heavy dark block the marketing site uses.
 */
export function ShowcaseFooter() {
  const t = useTranslations("showcase.footer");
  return (
    <footer className="mt-auto border-t border-surface-line">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-content-muted sm:flex-row sm:px-6 lg:px-8">
        <a href={SITE_URL} className="flex items-center gap-2 transition-colors hover:text-content">
          {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
          <img src="/assets/icon.png" alt="" className="size-5 object-contain" />
          <span>
            {t.rich("poweredBy", { b: (c) => <span className="font-semibold text-content">{c}</span> })}
          </span>
        </a>
        <a
          href={SITE_URL}
          className="inline-flex items-center gap-1 font-medium text-brand-text hover:underline"
        >
          {t("cta")}
          <Icon className="rtl:-scale-x-100" icon="solar:arrow-right-linear" width={16} />
        </a>
      </div>
    </footer>
  );
}
