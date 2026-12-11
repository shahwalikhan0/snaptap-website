import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/app/app/components/ui";
import { pageContainer } from "@/app/app/components/marketing/SectionHeading";

/**
 * The route for catalogues that don't fit a plan. It was a two-column block
 * with a second "Ready to transform…" pitch and a "Get Started as Seller"
 * button beside it; the plans above already carry the trial button, so only
 * the enterprise card stays, as one line with one action.
 */
export function PricingCTA() {
  const t = useTranslations("pricing.cta");
  return (
    <section className="pb-20 sm:pb-28">
      <div className={pageContainer}>
        <div className="flex flex-col items-start gap-6 rounded-card border border-surface-line bg-surface-inset p-8 sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-content">
              {t("title")}
            </h2>
            <p className="mt-2 text-content-muted">
              {t("body")}
            </p>
          </div>
          <ButtonLink href="/navigations/contact" variant="secondary" className="shrink-0">
            {t("button")}
            <Icon className="rtl:-scale-x-100" icon="solar:arrow-right-linear" width={18} />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
