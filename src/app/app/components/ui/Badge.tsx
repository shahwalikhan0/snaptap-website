import { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/app/utils/cn";

type Tone = "neutral" | "info" | "success" | "warning" | "danger";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  /**
   * Badges are pills by default. Pass `pill={false}` for the rare case where
   * a label has to sit flush in a rounded-rect slot (e.g. a corner ribbon on
   * a thumbnail) and a capsule would leave visible gaps.
   */
  pill?: boolean;
  children: ReactNode;
}

/**
 * Tinted fill, saturated text, no border. A badge is small enough that a
 * border plus a fill plus text gives it three competing edges at 12px — the
 * fill alone separates it, and dropping the stroke is what makes a status
 * chip look printed on rather than boxed in.
 */
const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-surface-inset text-content-muted",
  info: "bg-info-subtle text-info-text",
  success: "bg-success-subtle text-success-text",
  warning: "bg-warning-subtle text-warning-text",
  danger: "bg-danger-subtle text-danger-text",
};

/**
 * Status/label chip. Tones map to the four kinds of feedback the app needs to
 * express (status, success, warning, error) so a billing state or plan label
 * always uses the same color language.
 */
export function Badge({
  tone = "neutral",
  pill = true,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold",
        pill ? "rounded-full" : "rounded-control",
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
