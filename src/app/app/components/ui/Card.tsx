import { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/app/utils/cn";

type Variant = "flat" | "raised" | "elevated" | "interactive";
type Padding = "none" | "sm" | "md" | "lg";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: Variant;
  padding?: Padding;
  children: ReactNode;
}

/**
 * A card is defined by its border, not by a shadow. The variants used to be
 * three rungs of drop shadow (sm / lg / card), which is why every surface in
 * the app looked like it was hovering a centimetre off the page; they are now
 * three degrees of *emphasis* on a flat surface, and only `interactive`
 * changes on hover.
 *
 *   flat        → the default; a hairline on the page
 *   raised      → same, plus a whisper of shadow to lift it off a busy area
 *   elevated    → a stronger edge, for the primary panel on a screen
 *   interactive → clickable: the border and fill respond, nothing moves
 *
 * `interactive` deliberately no longer translates on hover. A card that jumps
 * 4px under the cursor costs a frame of layout work and makes a grid of them
 * feel unsteady; tinting the surface reads as responsive and stays still.
 */
const VARIANT_CLASSES: Record<Variant, string> = {
  flat: "border-surface-line",
  raised: "border-surface-line shadow-card",
  elevated: "border-surface-line-strong shadow-card",
  interactive:
    "border-surface-line transition-colors hover:border-surface-line-strong hover:bg-surface-card-hover",
};

const PADDING_CLASSES: Record<Padding, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

/**
 * No "use client" directive: Card and Badge are pure and hook-free, so they
 * can be rendered from server components as well as client ones.
 */
export function Card({
  variant = "flat",
  padding = "md",
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card border bg-surface-card",
        VARIANT_CLASSES[variant],
        PADDING_CLASSES[padding],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mb-4 border-b border-surface-line pb-4", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-title font-bold text-content", className)}
      {...rest}
    >
      {children}
    </h3>
  );
}

export function CardFooter({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-4 flex items-center gap-3 border-t border-surface-line pt-4",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
