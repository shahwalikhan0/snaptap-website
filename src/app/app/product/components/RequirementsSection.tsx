import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

/**
 * The spec sheet. Capture needs Apple Object Capture (LiDAR + A14 or later,
 * so iPhone 12 Pro onwards) and the app targets iOS 18 — see
 * `snaptap-ios/CLAUDE.md`. Update this list if either changes.
 */
const COLUMNS = [
  {
    icon: "solar:user-rounded-linear",
    key: "you",
    items: ["iphone", "ios", "app"],
  },
  {
    icon: "solar:users-group-rounded-linear",
    key: "customers",
    items: ["camera", "phone", "browser"],
  },
] as const;

export function RequirementsSection() {
  const t = useTranslations("product.requirements");
  return (
    <section className="border-t border-surface-line py-20 sm:py-24">
      <div className={`${pageContainer} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
        <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")}>
          {t("intro")}
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          {COLUMNS.map((c) => (
            <div key={c.key} className="rounded-card border border-surface-line bg-surface-card p-6">
              <h3 className="flex items-center gap-2 font-semibold text-content">
                <Icon icon={c.icon} width={20} className="text-brand-text" />
                {t(`columns.${c.key}.title`)}
              </h3>
              <ul className="mt-4 space-y-3">
                {c.items.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-content-muted">
                    <Icon icon="solar:check-circle-linear" width={18} className="mt-px shrink-0 text-success" />
                    {t(`columns.${c.key}.items.${item}`)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
