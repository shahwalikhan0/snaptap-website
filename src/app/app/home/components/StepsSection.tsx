"use client";

import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";
import { ScanVisual, TapVisual, ExperienceVisual } from "@/app/app/components/visuals/SliderScenes";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

const STEPS = [
  {
    key: "snap",
    Visual: ScanVisual,
  },
  {
    key: "tap",
    Visual: TapVisual,
  },
  {
    key: "experience",
    Visual: ExperienceVisual,
  },
];

/**
 * Snap · Tap · Experience, as three columns you read at your own pace.
 *
 * The same three steps were a scroll-pinned slider that held the screen for
 * 3.6 viewport heights, swapping text as you scrolled, with a separate
 * four-step "How SnapTap Works" above it. NN/g's scrolljacking research found
 * pinned, scroll-driven reading the worst case for usability, and two
 * "how it works" sections told the story twice.
 */
export function StepsSection() {
  const t = useTranslations("home.steps");
  const fmt = useFormat();
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-surface-inset py-20 sm:py-28">
      <div className={pageContainer}>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")}>
          {t("subtitle")}
        </SectionHeading>

        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.key} className="flex flex-col overflow-hidden rounded-card border border-surface-line bg-surface-card">
              <div className="relative aspect-[4/3]">
                <s.Visual title={t(`items.${s.key}.alt`)} className="absolute inset-0 h-full w-full" />
              </div>
              <div className="p-6">
                <p className="text-sm font-semibold text-brand-text">
                  {fmt.number(i + 1)}. {t(`items.${s.key}.word`)}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-content">{t(`items.${s.key}.title`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-content-muted">{t(`items.${s.key}.text`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
