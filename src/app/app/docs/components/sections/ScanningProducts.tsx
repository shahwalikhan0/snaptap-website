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

const BOXES = [
  {
    key: "compatible",
    icon: "mdi:check-circle",
    color: "bg-green-50 border-green-200",
    iconColor: "text-green-600",
  },
  {
    key: "incompatible",
    icon: "mdi:close-circle",
    color: "bg-red-50 border-red-100",
    iconColor: "text-red-400",
  },
] as const;

const TIPS = [
  { key: "lighting", icon: "mdi:weather-sunny" },
  { key: "around", icon: "mdi:rotate-3d-variant" },
  { key: "background", icon: "mdi:table-furniture" },
  { key: "reflective", icon: "mdi:eye-off-outline" },
  { key: "scale", icon: "mdi:ruler" },
] as const;

export function ScanningProducts() {
  const t = useTranslations("docs.scanning");
  return (
    <section id="scanning" className="mb-16 scroll-mt-28">
      <SectionHeading>{t("title")}</SectionHeading>
      <p className="text-content-muted text-sm sm:text-base leading-relaxed mb-6">
        {t("intro")}
      </p>

      <SubHeading id="scan-requirements">{t("requirements.title")}</SubHeading>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {BOXES.map((box) => (
          <div key={box.key} className={`${box.color} border rounded-brand p-4`}>
            <div className="flex items-center gap-2 mb-3">
              <Icon icon={box.icon} className={box.iconColor} width={18} />
              <p className="font-bold text-content text-sm">{t(`requirements.${box.key}.title`)}</p>
            </div>
            <ul className="space-y-1">
              {(t.raw(`requirements.${box.key}.items`) as string[]).map((item, j) => (
                <li key={j} className="text-xs text-content-muted">
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <SubHeading id="scan-tips">{t("tips.title")}</SubHeading>
      <div className="space-y-4 mb-4">
        {TIPS.map((tip) => (
          <div
            key={tip.key}
            className="flex gap-4 p-4 bg-surface-inset rounded-brand border border-surface-line"
          >
            <div className="w-9 h-9 rounded-brand bg-brand-subtle flex items-center justify-center shrink-0">
              <Icon icon={tip.icon} className="text-brand-text" width={18} />
            </div>
            <div>
              <p className="font-bold text-content text-sm mb-1">
                {t(`tips.items.${tip.key}.title`)}
              </p>
              <p className="text-content-muted text-xs leading-relaxed">
                {t(`tips.items.${tip.key}.desc`)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <SubHeading id="scan-upload">{t("upload.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t("upload.body")}
      </p>
      <StepList steps={t.raw("upload.steps") as Step[]} />
      <InfoBox type="info">{t("upload.info")}</InfoBox>

      <SubHeading id="scan-area-mode">{t("areaMode.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t.rich("areaMode.body", richTags)}
      </p>
      <CheckList items={t.raw("areaMode.items") as string[]} />
      <InfoBox type="tip">{t("areaMode.tip")}</InfoBox>
    </section>
  );
}
