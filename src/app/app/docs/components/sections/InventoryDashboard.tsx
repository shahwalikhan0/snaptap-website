"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { SectionHeading, SubHeading, InfoBox, CheckList, richTags } from "../shared";

const CARDS = [
  { key: "active", icon: "mdi:eye" },
  { key: "inactive", icon: "mdi:eye-off" },
  { key: "edit", icon: "mdi:pencil" },
  { key: "delete", icon: "mdi:delete" },
] as const;

export function InventoryDashboard() {
  const t = useTranslations("docs.inventory");
  return (
    <section id="inventory" className="mb-16 scroll-mt-28">
      <SectionHeading>{t("title")}</SectionHeading>
      <p className="text-content-muted text-sm sm:text-base leading-relaxed mb-6">
        {t("intro")}
      </p>

      <SubHeading id="inv-manage">{t("manage.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t("manage.body")}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {CARDS.map((card) => (
          <div
            key={card.key}
            className="flex gap-3 p-4 rounded-brand border border-surface-line bg-surface-inset"
          >
            <Icon
              icon={card.icon}
              className="text-brand-text shrink-0 mt-0.5"
              width={18}
            />
            <div>
              <p className="font-bold text-content text-sm mb-1">
                {t(`manage.cards.${card.key}.title`)}
              </p>
              <p className="text-content-muted text-xs leading-relaxed">
                {t(`manage.cards.${card.key}.desc`)}
              </p>
            </div>
          </div>
        ))}
      </div>
      <InfoBox type="warning">{t.rich("manage.warning", richTags)}</InfoBox>

      <SubHeading id="inv-embed">{t("embed.title")}</SubHeading>
      <p className="text-content-muted text-sm leading-relaxed mb-3">
        {t.rich("embed.body", richTags)}
      </p>
      {/* Code is code: left-to-right in every language. */}
      <div dir="ltr">
      <div className="bg-slate-900 rounded-brand p-5 font-mono text-xs text-slate-300 overflow-x-auto mb-4">
          <span className="text-content-muted">{`<!-- Copy this into your product page -->`}</span>
          {"\n"}
          <span className="text-brand-text">&lt;iframe</span>
          {"\n  "}
          <span className="text-green-400">src</span>
          <span className="text-slate-300">=</span>
          <span className="text-amber-300">
            "https://api.gosnaptap.com/model/name/YOUR_PRODUCT_ID"
          </span>
          {"\n  "}
          <span className="text-green-400">width</span>
          <span className="text-slate-300">=</span>
          <span className="text-amber-300">"100%"</span>
          {"\n  "}
          <span className="text-green-400">height</span>
          <span className="text-slate-300">=</span>
          <span className="text-amber-300">"500"</span>
          {"\n  "}
          <span className="text-green-400">allow</span>
          <span className="text-slate-300">=</span>
          <span className="text-amber-300">"xr-spatial-tracking"</span>
          {"\n  "}
          <span className="text-green-400">frameborder</span>
          <span className="text-slate-300">=</span>
          <span className="text-amber-300">"0"</span>
          {"\n"}
          <span className="text-brand-text">&gt;&lt;/iframe&gt;</span>
        </div>
      </div>
      <InfoBox type="tip">{t.rich("embed.tip", richTags)}</InfoBox>

      <SubHeading id="inv-qr">{t("qr.title")}</SubHeading>
      <CheckList items={t.raw("qr.items") as string[]} />
    </section>
  );
}
