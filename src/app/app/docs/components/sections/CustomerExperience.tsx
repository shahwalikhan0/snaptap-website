"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { SectionHeading } from "../shared";

const ITEMS = [
  { key: "scan", icon: "mdi:qrcode-scan" },
  { key: "launch", icon: "mdi:augmented-reality" },
  { key: "scale", icon: "mdi:ruler-square" },
  { key: "rate", icon: "mdi:star-outline" },
  { key: "favorites", icon: "mdi:heart-outline" },
  { key: "contact", icon: "mdi:chat-outline" },
] as const;

export function CustomerExperience() {
  const t = useTranslations("docs.customer");
  return (
    <section id="customer" className="mb-16 scroll-mt-28">
      <SectionHeading>{t("title")}</SectionHeading>
      <p className="text-content-muted text-sm sm:text-base leading-relaxed mb-6">
        {t("intro")}
      </p>

      <div className="space-y-4">
        {ITEMS.map((item) => (
          <div
            key={item.key}
            className="flex gap-4 p-4 sm:p-5 rounded-brand border border-surface-line bg-surface-inset hover:border-brand-line hover:bg-white transition-all"
          >
            <div className="w-10 h-10 rounded-brand bg-brand-subtle flex items-center justify-center shrink-0">
              <Icon icon={item.icon} className="text-brand-text" width={20} />
            </div>
            <div>
              <p className="font-bold text-content text-sm mb-1">
                {t(`items.${item.key}.title`)}
              </p>
              <p className="text-content-muted text-xs leading-relaxed">
                {t(`items.${item.key}.desc`)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
