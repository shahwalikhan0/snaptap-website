"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Navbar from "../../app/components/navbar";
import Footer from "../../app/components/footer";
import { pageContainer } from "../../app/components/marketing/SectionHeading";
import { cn } from "@/app/utils/cn";
import { useLocale, useTranslations } from "next-intl";

interface TocItem {
  id: string;
  label: string;
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/**
 * The frame for Terms, Privacy and Refunds: a plain heading with the date,
 * then the text beside a table of contents.
 *
 * Each page used to open with an icon in a tinted square over a spaced-caps
 * "LEGAL" label, then run 15 sections as one unbroken column with no way to
 * jump to "Cancellation" or "Data retention". A table of contents is the
 * consistent advice for long policy pages (Google's terms keep theirs in a
 * sticky sidebar), so the contents are built from each page's own `h2`s:
 * sticky from `lg`, a collapsible list above the text on a phone, where a
 * sidebar has no room.
 *
 * Built from the DOM rather than a list in each page, so a section added to a
 * policy can't be missing from its contents.
 */
export function LegalLayout({
  title,
  updated,
  children,
}: {
  title: string;
  /** "Last updated" date, as written in the policy. */
  updated?: string;
  children: ReactNode;
}) {
  const t = useTranslations("nav.legal");
  // The policies exist in English only, and the English text governs. In
  // Arabic the chrome is translated, a notice says so, and the English
  // body keeps its own language and direction so it still reads correctly.
  const englishOnly = useLocale() !== "en";
  const en = englishOnly ? ({ lang: "en", dir: "ltr" } as const) : {};
  const article = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<TocItem[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const root = article.current;
    if (!root) return;
    const headings = [...root.querySelectorAll("h2")];
    const used = new Set<string>();
    const next = headings.map((h) => {
      let id = h.id || slug(h.textContent ?? "") || "section";
      while (used.has(id)) id = `${id}-2`;
      used.add(id);
      h.id = id;
      h.classList.add("scroll-mt-28");
      return { id, label: h.textContent?.trim() ?? id };
    });
    setItems(next);

    // The section whose heading most recently crossed the top third.
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -66% 0px" },
    );
    headings.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, []);

  const toc = (
    <ol className="space-y-1 text-sm">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={active === item.id ? "location" : undefined}
            className={cn(
              "block rounded-control px-3 py-1.5 transition-colors",
              active === item.id
                ? "bg-surface-inset font-medium text-content"
                : "text-content-muted hover:text-content",
            )}
          >
            <span {...en}>{item.label}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="min-h-screen bg-surface-card text-content">
      <Navbar />

      <main className={`${pageContainer} pb-20 pt-28 sm:pt-36`}>
        <header className="max-w-3xl border-b border-surface-line pb-8">
          <p className="mb-3 text-sm font-semibold text-brand-text">{t("eyebrow")}</p>
          <h1 {...en} className="text-4xl font-semibold tracking-tight text-content sm:text-5xl">{title}</h1>
          {updated && (
            <p className="mt-4 text-sm text-content-subtle">
              {t.rich("updated", { date: () => <span {...en}>{updated}</span> })}
            </p>
          )}
          {englishOnly && (
            <p className="mt-4 rounded-control border border-surface-line bg-surface-inset px-4 py-3 text-sm text-content-muted">
              {t("englishOnly")}
            </p>
          )}
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
          <aside className="lg:order-none">
            {items.length > 0 && (
              <>
                <details className="group rounded-card border border-surface-line lg:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-content [&::-webkit-details-marker]:hidden">
                    {t("onThisPage")}
                    <span aria-hidden className="text-content-subtle transition-transform group-open:rotate-180">
                      ▾
                    </span>
                  </summary>
                  <nav aria-label={t("onThisPage")} className="border-t border-surface-line p-2">
                    {toc}
                  </nav>
                </details>
                <nav aria-label={t("onThisPage")} className="sticky top-28 hidden lg:block">
                  <p className="mb-2 px-3 text-sm font-semibold text-content">{t("onThisPage")}</p>
                  {toc}
                </nav>
              </>
            )}
          </aside>

          {/* ~70 characters a line: the measure long-form text reads best at. */}
          <div ref={article} {...en} className="max-w-[70ch] text-[15px] leading-relaxed sm:text-base">
            {children}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
