"use client";

import { useTranslations } from "next-intl";
import {
  SectionHeading,
  SubHeading,
  StepList,
  InfoBox,
  CheckList,
  richTags,
} from "../shared";

type Step = { title: string; desc: string };

// Plan names are product names and stay as the pricing API sends them.
const PLANS = [
  { plan: "Starter", scans: "20", key: "starter" },
  { plan: "Growth", scans: "50", key: "growth" },
  { plan: "Enterprise", scans: "80", key: "enterprise" },
  { plan: "Custom", scans: null, key: "custom" },
] as const;

export function GettingStarted() {
  const t = useTranslations("docs.gettingStarted");
  return (
    <section id="getting-started" className="mb-16 scroll-mt-28">
      <SectionHeading>{t("title")}</SectionHeading>
      <p className="text-content-muted text-sm sm:text-base leading-relaxed mb-6">
        {t("intro")}
      </p>

      <SubHeading id="gs-signup">{t("signup.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t("signup.body")}
      </p>
      <StepList steps={t.raw("signup.steps") as Step[]} />
      <InfoBox type="warning">{t.rich("signup.warning", richTags)}</InfoBox>

      <SubHeading id="gs-verify">{t("verify.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t("verify.body")}
      </p>
      <InfoBox type="tip">{t("verify.tip")}</InfoBox>

      <SubHeading id="gs-plan">{t("plan.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t.rich("plan.body", richTags)}
      </p>
      <div className="overflow-x-auto rounded-brand border border-surface-line mb-4">
        <table className="w-full text-sm text-start">
          <thead className="bg-surface-inset border-b border-surface-line">
            <tr>
              {(["plan", "scans", "bestFor"] as const).map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 font-bold text-content-muted text-xs uppercase tracking-wider"
                >
                  {t(`plan.columns.${h}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-line">
            {PLANS.map((row) => (
              <tr key={row.plan} className="hover:bg-surface-card-hover transition-colors">
                <td className="px-4 py-3 font-semibold text-content">
                  {row.plan}
                </td>
                <td className="px-4 py-3 text-brand-text font-bold">
                  {row.scans ?? t("plan.customScans")}
                </td>
                <td className="px-4 py-3 text-content-muted">{t(`plan.bestFor.${row.key}`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <InfoBox type="info">{t("plan.info")}</InfoBox>

      <SubHeading id="gs-ios">{t("ios.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t("ios.body")}
      </p>
      <CheckList items={t.raw("ios.items") as string[]} />
      <InfoBox type="warning">{t.rich("ios.warning", richTags)}</InfoBox>
    </section>
  );
}
