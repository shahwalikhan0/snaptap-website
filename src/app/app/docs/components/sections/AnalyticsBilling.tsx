"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import {
  SectionHeading,
  SubHeading,
  InfoBox,
  StepList,
  CheckList,
  richTags,
} from "../shared";

type Step = { title: string; desc: string };

export function AnalyticsBilling() {
  const t = useTranslations("docs.analytics");

  return (
    <section id="analytics" className="mb-16 scroll-mt-28">
      <SectionHeading>{t("title")}</SectionHeading>

      <SubHeading id="ana-views">{t("views.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t.rich("views.body", richTags)}
      </p>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t("views.insightsShows")}
      </p>
      <CheckList items={t.raw("views.items") as string[]} />

      <SubHeading id="ana-billing">{t("billing.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t.rich("billing.body", richTags)}
      </p>
      <div className="space-y-3 mb-4">
        {(t.raw("billing.parts") as Step[]).map((item, i) => (
          <div
            key={i}
            className="flex gap-3 p-4 bg-brand-subtle rounded-brand border border-brand-line"
          >
            <Icon
              icon="mdi:receipt-text-outline"
              className="text-brand-text shrink-0 mt-0.5"
              width={18}
            />
            <div>
              <p className="font-bold text-brand-text text-sm mb-1">
                {item.title}
              </p>
              <p className="text-content-muted text-xs leading-relaxed">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
      <InfoBox type="info">{t("billing.info")}</InfoBox>

      <SubHeading id="ana-plans">{t("plans.title")}</SubHeading>
      <StepList steps={t.raw("plans.steps") as Step[]} />
      <InfoBox type="warning">{t.rich("plans.warning", richTags)}</InfoBox>
    </section>
  );
}
