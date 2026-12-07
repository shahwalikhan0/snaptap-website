"use client";

import { cn } from "@/app/utils/cn";

interface CategoryChipsProps {
  categories: string[];
  /** `null` is "All". */
  active: string | null;
  onChange: (category: string | null) => void;
}

/**
 * A horizontally scrolling row of filter chips.
 *
 * Not `SegmentedControl`: that holds a fixed handful of options in one track,
 * and the categories here are open-ended and scroll. These are toggles that
 * filter one list, so each is a button with `aria-pressed`.
 */
export function CategoryChips({
  categories,
  active,
  onChange,
}: CategoryChipsProps) {
  const items: Array<{ key: string; label: string; value: string | null }> = [
    { key: "__all", label: "All", value: null },
    ...categories.map((c) => ({ key: c, label: c, value: c })),
  ];

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 [&::-webkit-scrollbar]:hidden"
    >
      {items.map((item) => {
        const selected = item.value === active;
        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(item.value)}
            className={cn(
              "h-9 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-page",
              selected
                ? "border-content bg-content text-surface-card"
                : "border-surface-line-strong bg-surface-card text-content hover:border-content",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
