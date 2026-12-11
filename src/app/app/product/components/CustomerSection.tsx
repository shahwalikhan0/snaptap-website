"use client";

import dynamic from "next/dynamic";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

const ModelViewer = dynamic(() => import("../../components/ModelViewerWrapper"), { ssr: false });

/**
 * What each device does with the same link — straight from the viewer
 * template (`snaptap-server/utils/templateUtils.js`, `ar-modes="scene-viewer
 * webxr quick-look"`). A computer gets the 3D model and a note that AR needs
 * a phone; the page says so rather than implying AR everywhere.
 */
const PLATFORMS = [
  {
    icon: "solar:smartphone-linear",
    key: "iphone",
  },
  {
    icon: "solar:smartphone-2-linear",
    key: "android",
  },
  {
    icon: "solar:monitor-linear",
    key: "computer",
  },
] as const;

export function CustomerSection() {
  const t = useTranslations("product.customers");
  return (
    <section id="customers" className="scroll-mt-24 border-t border-surface-line bg-surface-inset/50 py-20 sm:py-24">
      <div className={`${pageContainer} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")}>
            {t("intro")}
          </SectionHeading>
          <ul className="mt-8 divide-y divide-surface-line border-y border-surface-line">
            {PLATFORMS.map((p) => (
              <li key={p.key} className="flex gap-4 py-4">
                <Icon icon={p.icon} width={22} className="mt-0.5 shrink-0 text-brand-text" />
                <p className="text-sm leading-relaxed text-content-muted">
                  <span className="font-medium text-content">{t(`platforms.${p.key}.name`)}. </span>
                  {t(`platforms.${p.key}.text`)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <figure>
          <div className="aspect-[4/3] overflow-hidden rounded-card border border-surface-line bg-surface-card">
            <ModelViewer />
          </div>
          <figcaption className="mt-3 flex items-center justify-center gap-1.5 text-sm text-content-subtle">
            <Icon icon="solar:rotate-anticlockwise-linear" width={16} className="shrink-0" />
            <span className="pointer-coarse:hidden">{t("captionPointer")}</span>
            <span className="hidden pointer-coarse:inline">{t("captionTouch")}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
