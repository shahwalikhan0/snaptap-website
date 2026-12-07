"use client";

import { Icon } from "@iconify/react";
import { cn } from "@/app/utils/cn";

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  /** Iconify name. Optional — a plain text pill is fine. */
  icon?: string;
  /** Rendered after the label, dimmed. For counts. */
  count?: number | string;
}

interface TabsProps<T extends string> {
  items: readonly TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** Accessible name for the tablist. Required — it is the only label it has. */
  ariaLabel: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Segmented pill tabs.
 *
 * This exact markup was hand-rolled three times (inventory status filter,
 * billing sections, profile sections) before it became a component, and the
 * three copies had already drifted on padding and on how the count was
 * styled. If a fourth screen needs section tabs, it uses this.
 *
 * No track behind the group: the pills sit directly on whatever surface they
 * are on. A track is only needed when the segments are adjacent with no gap,
 * where the gutter would otherwise read as a rendering seam.
 *
 * These are *section* tabs. App-level destinations belong in the admin rail,
 * not here — see components/admin/adminNav.ts.
 */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  size = "md",
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("flex items-center gap-1 overflow-x-auto", className)}
    >
      {items.map((item) => {
        const isActive = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60",
              size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm",
              isActive
                ? "bg-brand-subtle text-brand-text"
                : "text-content-muted hover:bg-surface-card-hover hover:text-content",
            )}
          >
            {item.icon && (
              <Icon
                icon={item.icon}
                width={size === "sm" ? 15 : 18}
                className={isActive ? "text-brand-text" : "text-content-subtle"}
              />
            )}
            {item.label}
            {item.count !== undefined && (
              <span
                className={cn(
                  "text-xs font-bold tabular-nums",
                  isActive ? "text-brand-text/70" : "text-content-subtle",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
