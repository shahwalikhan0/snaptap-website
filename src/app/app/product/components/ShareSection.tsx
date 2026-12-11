import Link from "next/link";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { ShowcaseVisual } from "../../components/visuals/CardScenes";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

const WAYS = [
  { icon: "solar:qr-code-linear", key: "qr" },
  { icon: "solar:link-round-linear", key: "link" },
  { icon: "solar:code-square-linear", key: "embed" },
] as const;

/**
 * The showcase (`/app/showcase/[brandId]`) gets the big card because nothing
 * else on the site mentions it, and it's the answer for anyone with more than
 * a handful of products: one code on a table opens the whole menu.
 */
export function ShareSection() {
  const t = useTranslations("product.share");
  return (
    <section id="share" className="scroll-mt-24 py-20 sm:py-24">
      <div className={pageContainer}>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")}>
          {t("intro")}
        </SectionHeading>

        <div className="mt-14 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <article className="flex flex-col overflow-hidden rounded-card border border-surface-line bg-surface-card">
            <div className="relative aspect-[2/1] border-b border-surface-line">
              <ShowcaseVisual
                title={t("visualAlt")}
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <div className="p-6 sm:p-8">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-content">
                <Icon icon="solar:shop-2-linear" width={20} className="text-brand-text" />
                {t("showcase.title")}
              </h3>
              <p className="mt-2 leading-relaxed text-content-muted">
                {t("showcase.text")}
              </p>
            </div>
          </article>

          <ul className="grid gap-4">
            {WAYS.map((w) => (
              <li key={w.key} className="flex gap-4 rounded-card border border-surface-line bg-surface-card p-5 sm:p-6">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-brand-subtle text-brand-text">
                  <Icon icon={w.icon} width={20} />
                </span>
                <div>
                  <h3 className="font-medium text-content">{t(`ways.${w.key}.title`)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-content-muted">{t.rich(`ways.${w.key}.text`, {
                      docs: (c) => (
                        <Link href="/app/docs" className="font-medium text-brand-text underline-offset-4 hover:underline">
                          {c}
                        </Link>
                      ),
                    })}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
