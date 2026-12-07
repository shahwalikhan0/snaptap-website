"use client";

import { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/app/utils/cn";
import { SPRING_DEFAULT, TAP_SCALE } from "@/app/utils/motion";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: Variant;
  size?: Size;
  /** Shows a spinner and blocks interaction. Keeps the button's width stable. */
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

/**
 * No drop shadows. A button is not floating above the page, so a shadow on it
 * is decoration — and a *tinted* one (`shadow-snaptap-blue-dark/20`, which is
 * what these used to carry) is the most dated thing in the kit. Separation
 * comes from the fill, and feedback from the color transition.
 */
const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-brand text-content-on-brand hover:bg-brand-hover",
  secondary:
    "bg-surface-card text-content border border-surface-line-strong hover:bg-surface-card-hover hover:border-content-subtle",
  ghost: "bg-transparent text-brand-text hover:bg-brand-subtle",
  danger: "bg-danger text-content-on-brand hover:brightness-110",
};

/**
 * Sizes are padding-derived rather than fixed-height so a caller passing its
 * own `py-*` still wins through twMerge, as it could before.
 */
const SIZE_CLASSES: Record<Size, string> = {
  sm: "px-4 py-2 text-sm gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-6 py-3 text-[15px] gap-2",
};

/**
 * Fully round, at every size. A pill is the clearest signal that an element is
 * pressable rather than a container, which is why it survives at 12px labels
 * where a 4px corner just looks like a mistake.
 *
 * Feedback fires on the press (whileTap), not on release, and settles with a
 * critically damped spring rather than a fixed-duration CSS transition — so
 * it stays interruptible if the user presses again mid-settle. There is no
 * hover scale: growing on hover competes with the press, and a color change
 * reads as responsive without moving the layout under the cursor.
 */
export function Button({
  variant = "primary",
  size = "lg",
  loading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  const isInert = disabled || loading;

  return (
    <motion.button
      whileTap={isInert ? undefined : TAP_SCALE}
      transition={SPRING_DEFAULT}
      disabled={isInert}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex items-center justify-center rounded-full font-semibold transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card",
        "disabled:cursor-not-allowed disabled:opacity-60",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && "w-full",
        className,
      )}
      {...rest}
    >
      {loading && (
        <svg
          className="size-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            className="opacity-25"
          />
          <path
            d="M4 12a8 8 0 0 1 8-8"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      )}
      {children}
    </motion.button>
  );
}
