import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { ButtonLink } from "../../components/ui";
import { pageContainer } from "../../components/marketing/SectionHeading";

/** The four parts of the product, in the order a product moves through them. */
const TOUR = [
  { href: "#capture", icon: "solar:camera-linear", key: "capture" },
  { href: "#manage", icon: "solar:widget-5-linear", key: "manage" },
  { href: "#share", icon: "solar:qr-code-linear", key: "share" },
  { href: "#customers", icon: "solar:smartphone-linear", key: "customers" },
] as const;

/**
 * The home page sells the outcome; this page answers "what exactly do I get".
 * So the hero is short and its second half is a table of contents: four
 * cards that jump to the four parts of the product.
 */
export function ProductHero() {
  const t = useTranslations("product.hero");
  return (
    <section className="relative overflow-hidden bg-surface-card pb-16 pt-28 sm:pb-20 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -start-40 -top-40 size-[36rem] rounded-full bg-brand/10 blur-3xl"
      />
      <div className={`${pageContainer} relative`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-brand-text">{t("eyebrow")}</p>
          <h1 className="mt-4 text-display font-semibold text-content">
            {t("title")}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-content-muted">
            {t("body")}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/app/sign-up">{t("startTrial")}</ButtonLink>
            <ButtonLink href="/app/pricing" variant="secondary">
              {t("seePricing")}
            </ButtonLink>
          </div>
        </div>

        <nav aria-label={t("onThisPage")} className="mt-14 sm:mt-16">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {TOUR.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="group flex h-full flex-col gap-3 rounded-card border border-surface-line bg-surface-card p-4 transition-colors hover:border-surface-line-strong hover:bg-surface-inset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 sm:p-5"
                >
                  <span className="flex size-10 items-center justify-center rounded-control bg-brand-subtle text-brand-text">
                    <Icon icon={item.icon} width={20} />
                  </span>
                  <span>
                    <span className="flex items-center gap-1 font-medium text-content">
                      {t(`tour.${item.key}.label`)}
                      <Icon
                        icon="solar:arrow-down-linear"
                        width={14}
                        className="text-content-subtle transition-transform group-hover:translate-y-0.5"
                      />
                    </span>
                    <span className="mt-0.5 block text-sm text-content-muted">{t(`tour.${item.key}.text`)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
