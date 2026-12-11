"use client";

import { useTranslations } from "next-intl";
import { BusinessVisual, MenuVisual, RoomVisual } from "@/app/app/components/visuals/CardScenes";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

const CASES = [
  {
    key: "stores",
    Visual: BusinessVisual,
  },
  {
    key: "restaurants",
    Visual: MenuVisual,
  },
  {
    key: "furniture",
    Visual: RoomVisual,
  },
];

/**
 * Who it's for. Each card is a picture and one sentence. They used to carry
 * four bullets each, two of them "(coming soon)": a page selling what
 * exists shouldn't lead with what doesn't yet.
 */
export function UseCasesSection() {
  const t = useTranslations("home.useCases");
  return (
    <section className="bg-surface-card py-20 sm:py-28">
      <div className={pageContainer}>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {CASES.map((c) => (
            <article key={c.key} className="group overflow-hidden rounded-card border border-surface-line bg-surface-card">
              <div className="relative aspect-[2/1] overflow-hidden border-b border-surface-line">
                <c.Visual
                  title={t(`items.${c.key}.alt`)}
                  className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-content">{t(`items.${c.key}.title`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-content-muted">{t(`items.${c.key}.text`)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
