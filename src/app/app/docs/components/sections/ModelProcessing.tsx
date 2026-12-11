"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { SectionHeading, SubHeading, InfoBox, CheckList, richTags } from "../shared";

const PIPELINE = [
  { key: "received", icon: "mdi:upload" },
  { key: "image", icon: "mdi:image-plus" },
  { key: "conversion", icon: "mdi:swap-horizontal" },
  { key: "qr", icon: "mdi:qrcode-plus" },
  { key: "finalized", icon: "mdi:database-check" },
  { key: "notified", icon: "mdi:bell-check" },
] as const;

export function ModelProcessing() {
  const t = useTranslations("docs.processing");
  return (
    <section id="processing" className="mb-16 scroll-mt-28">
      <SectionHeading>{t("title")}</SectionHeading>
      <p className="text-content-muted text-sm sm:text-base leading-relaxed mb-6">
        {t("intro")}
      </p>

      <SubHeading id="proc-pipeline">{t("pipeline.title")}</SubHeading>
      <div className="space-y-0 mb-6">
        {PIPELINE.map((step, i, arr) => (
          <div key={step.key} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-9 h-9 rounded-brand bg-brand text-content-on-brand flex items-center justify-center shrink-0 z-10">
                <Icon icon={step.icon} width={17} />
              </div>
              {i < arr.length - 1 && (
                <div className="w-px flex-1 bg-brand/20 my-1" />
              )}
            </div>
            <div className="pb-6">
              <p className="font-bold text-content text-sm mb-1">
                {t(`pipeline.steps.${step.key}.label`)}
              </p>
              <p className="text-content-muted text-xs leading-relaxed">
                {/* raw: the QR step quotes a URL with "{productId}" in it. */}
                {t.raw(`pipeline.steps.${step.key}.desc`) as string}
              </p>
            </div>
          </div>
        ))}
      </div>
      <InfoBox type="warning">{t.rich("pipeline.warning", richTags)}</InfoBox>

      <SubHeading id="proc-notifications">{t("notifications.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t("notifications.body")}
      </p>
      <CheckList items={t.raw("notifications.items") as string[]} />

      <SubHeading id="proc-qr">{t("qr.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t("qr.body")}
      </p>
      <div className="bg-surface-inset rounded-brand border border-surface-line p-5 my-4 font-mono text-xs text-content-muted break-all">
        {t("qr.format")}{" "}
        <span dir="ltr" className="text-brand-text font-bold">
          https://api.gosnaptap.com/model/name/&#123;productId&#125;
        </span>
      </div>
      <CheckList items={t.raw("qr.items") as string[]} />
    </section>
  );
}
