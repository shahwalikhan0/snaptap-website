import Link from "next/link";
import { useTranslations } from "next-intl";
import { SectionHeading, pageContainer } from "@/app/app/components/marketing/SectionHeading";

const link = "font-medium text-brand-text hover:underline underline-offset-4";

/**
 * The questions that stand between a visitor and a plan. No figures here:
 * every price and rate is on the cards above, read from the server, so this
 * can never quote a stale number.
 */
const FAQ: { id: string; href?: string }[] = [
  { id: "views" },
  { id: "trial" },
  { id: "change", href: "/navigations/refunds" },
  { id: "currency", href: "/navigations/terms" },
];

export function PricingFaq() {
  const t = useTranslations("pricing.faq");
  return (
    <section className="border-t border-surface-line py-20 sm:py-24">
      <div className={`${pageContainer} grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
        <SectionHeading align="left" eyebrow={t("eyebrow")} title={t("title")} />
        <div className="divide-y divide-surface-line border-y border-surface-line">
          {FAQ.map((item) => (
            <details key={item.id} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-content [&::-webkit-details-marker]:hidden">
                {t(`${item.id}.q`)}
                <span
                  aria-hidden="true"
                  className="text-xl leading-none text-content-subtle transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 pe-8 text-sm leading-relaxed text-content-muted">
                {item.href
                  ? t.rich(`${item.id}.a`, {
                      link: (chunks) => (
                        <Link href={item.href!} className={link}>
                          {chunks}
                        </Link>
                      ),
                    })
                  : t(`${item.id}.a`)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
