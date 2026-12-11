import { useTranslations } from "next-intl";
import { pageContainer } from "@/app/app/components/marketing/SectionHeading";

/**
 * The pricing page's heading: what it is and the trial, in two lines, so the
 * plans start in the first screen. The old hero ("Plans That Grow With You",
 * a badge and a "See All Plans" button) took the whole first screen to say
 * nothing a price card doesn't.
 */
export function PricingHero() {
  const t = useTranslations("pricing.hero");
  return (
    <section className="pb-10 pt-28 sm:pb-12 sm:pt-36">
      <div className={`${pageContainer} text-center`}>
        <p className="mb-3 text-sm font-semibold text-brand-text">{t("eyebrow")}</p>
        <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-content sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-content-muted">
          {t("subtitle")}
        </p>
      </div>
    </section>
  );
}
