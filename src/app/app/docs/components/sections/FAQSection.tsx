"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { FAQItem, SectionHeading } from "../shared";

export function FAQSection() {
  const router = useRouter();
  const t = useTranslations("docs.faq");

  return (
    <section id="faq" className="mb-4 scroll-mt-28">
      <SectionHeading>{t("title")}</SectionHeading>
      <div className="space-y-4">
        {(t.raw("items") as { q: string; a: string }[]).map((item, i) => (
          <FAQItem key={i} q={item.q} a={item.a} />
        ))}
      </div>

      <div className="mt-10 p-6 bg-brand-subtle border border-brand-line rounded-brand text-center">
        <p className="text-content-muted text-sm mb-4">
          {t("stillQuestions")}
        </p>
        <button
          onClick={() => router.push("/navigations/contact")}
          className="bg-brand text-content-on-brand font-bold px-8 py-3 rounded-full hover:bg-brand-hover transition-colors text-sm"
        >
          {t("contact")}
        </button>
      </div>
    </section>
  );
}
