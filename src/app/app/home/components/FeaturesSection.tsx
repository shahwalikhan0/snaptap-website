"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

/**
 * Only what the product does today. The old page promised "QR scans, session
 * durations and conversion attribution… in real time"; Insights counts AR
 * views per product, so that is what this says.
 */
const FEATURES = [
  {
    icon: "solar:ruler-angular-linear",
    key: "scale",
  },
  {
    icon: "solar:smartphone-2-linear",
    key: "noApp",
  },
  {
    icon: "solar:qr-code-linear",
    key: "qr",
  },
  {
    icon: "solar:link-round-linear",
    key: "share",
  },
  {
    icon: "solar:widget-5-linear",
    key: "dashboard",
  },
  {
    icon: "solar:chart-2-linear",
    key: "insights",
  },
] as const;

export function FeaturesSection() {
  const t = useTranslations("home.features");
  return (
    <section className="border-t border-surface-line bg-surface-card py-20 sm:py-28">
      <div className={pageContainer}>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />

        <dl className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.key} className="flex gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-brand bg-brand-subtle text-brand-text">
                <Icon icon={f.icon} width={22} />
              </div>
              <div>
                <dt className="font-semibold text-content">{t(`items.${f.key}.title`)}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-content-muted">{t(`items.${f.key}.text`)}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
