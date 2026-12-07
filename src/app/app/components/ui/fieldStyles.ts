import { cn } from "@/app/utils/cn";

/**
 * The single source of truth for text-entry control appearance. Input,
 * Textarea and Select all render through this so they stay pixel-identical —
 * previously this exact class string was duplicated inline per control, which
 * is how they drift apart.
 */
export function controlClasses(hasError: boolean, className?: string) {
  return cn(
    // `outline` rather than `border` for the focus ring: an outline is drawn
    // outside the box and does not participate in layout, so focusing a field
    // cannot shift the row it sits in. A border that thickens on focus does.
    "w-full rounded-control bg-surface-inset px-4 py-3 text-sm text-content transition-colors",
    "outline outline-1 -outline-offset-1",
    "placeholder:text-content-placeholder",
    "disabled:cursor-not-allowed disabled:bg-surface-card-hover disabled:text-content-disabled",
    hasError
      ? "outline-danger focus:outline-2 focus:outline-danger"
      : "outline-surface-line-strong hover:outline-content-subtle focus:outline-2 focus:outline-brand",
    className,
  );
}

export const labelClasses =
  "mb-1.5 block text-sm font-semibold text-content-muted";

export const hintClasses = "mt-1.5 text-xs text-content-subtle";

export const errorClasses = "mt-1.5 text-xs font-medium text-danger-text";
