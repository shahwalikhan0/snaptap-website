"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/app/utils/cn";
import { useFormat } from "@/app/hooks/useFormat";
import type { ShowcaseCategory } from "../types";

interface CategoryChipsProps {
  categories: ShowcaseCategory[];
  /** Every live product: the count on "All". */
  total: number | null;
  /** `null` is "All". */
  active: string | null;
  onChange: (category: string | null) => void;
}

/**
 * The category row, as a band that sticks under the header.
 *
 * Sticky because this page is mostly opened from a QR code on a phone and
 * read like a menu: a long scroll, where the way to another section has to
 * stay within reach instead of at the top. Each chip carries its count, so a
 * visitor can tell a section of two from a section of forty before tapping.
 *
 * Not `SegmentedControl`: that holds a fixed handful of options in one track,
 * and the categories here are open-ended and scroll. These are toggles that
 * filter one list, so each is a button with `aria-pressed`.
 */
export function CategoryChips({ categories, total, active, onChange }: CategoryChipsProps) {
  const t = useTranslations("showcase.chips");
  const fmt = useFormat();
  const items: Array<{ key: string; label: string; value: string | null; count: number | null }> = [
    { key: "__all", label: t("all"), value: null, count: total },
    ...categories.map((c) => ({ key: c.name, label: c.name, value: c.name, count: c.count })),
  ];

  return (
    <div className="sticky top-16 z-30 border-b border-surface-line bg-surface-page/90 backdrop-blur-md">
      <div
        role="group"
        aria-label={t("aria")}
        className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:px-6 lg:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const selected = item.value === active;
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                onChange(item.value);
                // Deep in the list, a new filter starts at its top rather
                // than mid-way down; near the top, nothing moves. Back to the
                // list, not the page: the store header has nothing new to say.
                const list = document.getElementById("showcase-products");
                if (list && list.getBoundingClientRect().top < 0) {
                  list.scrollIntoView({ block: "start" });
                }
              }}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-page",
                selected
                  ? "border-content bg-content text-surface-card"
                  : "border-surface-line-strong bg-surface-card text-content hover:border-content",
              )}
            >
              {item.label}
              {item.count !== null && (
                <span className={cn("tabular-nums", selected ? "opacity-70" : "text-content-subtle")}>
                  {fmt.number(item.count)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
