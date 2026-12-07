import { cn } from "@/app/utils/cn";

/**
 * The single source of truth for text-entry control appearance. Input,
 * Textarea and Select all render through this so they stay pixel-identical —
 * previously this exact class string was duplicated inline per control, which
 * is how they drift apart.
 *
 * The look follows where current product UI has settled (Vercel's Geist,
 * shadcn/ui, Stripe, Linear) and replaces a grey filled box with a hard 2px
 * outline:
 * - **Card-coloured, hairline-bordered.** A field the colour of the surface
 *   it sits on, drawn by a 1px line, reads as "type here" without a grey slab
 *   per field. The inset fill is kept for disabled, where "you can't type
 *   here" is the point.
 * - **40px tall** (44px on phones, where the text is 16px), down from 46.
 * - **Focus is a brand border plus a soft halo** (`ring-4 ring-brand/15`), the
 *   pattern every one of those systems uses: visible, but not a heavy frame.
 *   Errors use the same shape in red.
 * - **16px text below `sm`.** iOS Safari zooms the page into any field whose
 *   text is under 16px; at 16px it doesn't. 14px from `sm` up.
 *
 * `outline` rather than `border` for the line: an outline does not take part
 * in layout, so an error or focus state can't shift the row it sits in. The
 * halo is a box-shadow (`ring`), which doesn't either.
 */
export function controlClasses(hasError: boolean, className?: string) {
  return cn(
    "w-full rounded-control bg-surface-card px-3 py-2.5 text-base text-content sm:text-sm",
    "outline outline-1 -outline-offset-1 transition-[outline-color,box-shadow]",
    "placeholder:text-content-placeholder",
    "focus:ring-4",
    "disabled:cursor-not-allowed disabled:bg-surface-inset disabled:text-content-muted",
    hasError
      ? "outline-danger focus:outline-danger focus:ring-danger/15"
      : "outline-surface-line-strong hover:outline-content-disabled focus:outline-brand focus:ring-brand/15 disabled:hover:outline-surface-line-strong",
    className,
  );
}

/** Labels are the field's name, so they read as text, not as a hint. */
export const labelClasses =
  "mb-1.5 block text-sm font-medium text-content";

export const hintClasses = "mt-1.5 text-xs text-content-subtle";

export const errorClasses = "mt-1.5 text-xs font-medium text-danger-text";
