"use client";

import { motion } from "framer-motion";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

const CARDS = [
  { icon: "mdi:store-outline", key: "sellers" },
  { icon: "mdi:account-eye-outline", key: "customers" },
] as const;

const STATS = ["iphone", "format", "qr", "noApp"] as const;

export function Introduction() {
  const t = useTranslations("docs.intro");
  return (
    <section id="introduction" className="mb-16 scroll-mt-28">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="inline-block text-brand-text text-xs font-extrabold uppercase tracking-widest mb-3">
          {t("eyebrow")}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-content mb-5 leading-tight">
          {t("title")}
        </h1>
        <p className="text-content-muted text-base sm:text-lg leading-relaxed mb-6">
          {t("body")}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {CARDS.map((card) => (
            <div
              key={card.key}
              className="rounded-brand border border-surface-line p-5 bg-surface-inset flex gap-4"
            >
              <div className="w-10 h-10 rounded-brand bg-brand-subtle flex items-center justify-center shrink-0">
                <Icon icon={card.icon} className="text-brand-text" width={20} />
              </div>
              <div>
                <p className="font-bold text-content text-sm mb-1">
                  {t(`cards.${card.key}.title`)}
                </p>
                <p className="text-content-muted text-xs leading-relaxed">
                  {t(`cards.${card.key}.desc`)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STATS.map((key) => (
            <div
              key={key}
              className="rounded-brand bg-brand-subtle border border-brand-line p-4 text-center"
            >
              <p className="text-brand-text font-extrabold text-base">
                {t(`stats.${key}.value`)}
              </p>
              <p className="text-content-muted text-xs mt-1">{t(`stats.${key}.label`)}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
