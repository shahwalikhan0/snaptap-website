"use client";

import { useId, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Icon } from "@iconify/react";
import { cn } from "@/app/utils/cn";
import { SPRING_DEFAULT } from "@/app/utils/motion";

export interface SegmentedItem<T extends string = string> {
  id: T;
  /** Visible text. Omit for an icon-only segment, and give `ariaLabel`. */
  label?: string;
  /** Iconify name. */
  icon?: string;
  /** Accessible name; required when there is no `label`. Also the tooltip. */
  ariaLabel?: string;
  /** Rendered after the label as a small pill. For counts. */
  count?: number | string;
  /** Rendered after the label as-is. For a note like "save $40". */
  suffix?: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  items: readonly SegmentedItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** Accessible name for the group. Required — it is the only label it has. */
  ariaLabel: string;
  /**
   * What the control *does*, which decides its ARIA, not its look:
   * - `tabs`: switches which section of a screen is shown (`tablist`/`tab`).
   * - `options`: picks one value of a setting (`radiogroup`/`radio`) — a
   *   billing interval, a theme.
   */
  kind?: "tabs" | "options";
  size?: "sm" | "md";
  /** Stretch to the container, segments sharing the width equally. */
  fullWidth?: boolean;
  /** `false` while `value` isn't known yet: nothing is drawn as selected. */
  ready?: boolean;
  className?: string;
}

/**
 * The one segmented control: an inset track with the selected segment raised
 * out of it as a card-coloured thumb that slides between segments.
 *
 * There were three copies of this — section tabs, the Monthly/Annual billing
 * interval and the admin rail's theme switch — each with its own track
 * colour, padding and selected style, so the same control looked different
 * on every screen. The look here is the billing interval's, which was the one
 * that read best. Anything that picks one of a few options in a row uses this.
 *
 * Not for a row of filter chips that scrolls past a handful of options (the
 * showcase's categories): that is a different control.
 *
 * The thumb is one element animated with a per-instance `layoutId`, so it
 * slides rather than blinking, and two controls on one screen never animate
 * into each other. `MotionProvider` makes it an instant swap under reduced
 * motion.
 */
export function SegmentedControl<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  kind = "tabs",
  size = "md",
  fullWidth = false,
  ready = true,
  className,
}: SegmentedControlProps<T>) {
  const thumbId = useId();
  const isTabs = kind === "tabs";

  return (
    <div
      role={isTabs ? "tablist" : "radiogroup"}
      aria-label={ariaLabel}
      className={cn(
        "max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-surface-line bg-surface-inset p-1",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        fullWidth ? "flex w-full" : "inline-flex",
        className,
      )}
    >
      {items.map((item) => {
        const selected = ready && item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role={isTabs ? "tab" : "radio"}
            {...(isTabs
              ? { "aria-selected": selected }
              : { "aria-checked": selected })}
            aria-label={item.label ? undefined : item.ariaLabel}
            title={item.label ? undefined : item.ariaLabel}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60",
              size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm",
              fullWidth && "flex-1",
              selected
                ? "text-brand-text"
                : "text-content-muted hover:text-content",
            )}
          >
            {selected && (
              <motion.span
                layoutId={thumbId}
                transition={SPRING_DEFAULT}
                aria-hidden
                className="absolute inset-0 rounded-full bg-surface-card shadow-card"
              />
            )}
            {item.icon && (
              <Icon
                icon={item.icon}
                width={size === "sm" ? 15 : 17}
                className={cn(
                  "relative",
                  selected ? "text-brand-text" : "text-content-subtle",
                )}
              />
            )}
            {item.label && <span className="relative">{item.label}</span>}
            {item.count !== undefined && (
              <span
                className={cn(
                  "relative min-w-5 rounded-full px-1.5 text-center text-xs font-bold tabular-nums",
                  selected
                    ? "bg-brand-subtle text-brand-text"
                    : "bg-surface-line/60 text-content-muted",
                )}
              >
                {item.count}
              </span>
            )}
            {item.suffix && <span className="relative">{item.suffix}</span>}
          </button>
        );
      })}
    </div>
  );
}
