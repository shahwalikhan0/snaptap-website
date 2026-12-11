import { useTranslations } from "next-intl";
import { cn } from "@/app/utils/cn";

interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Announced to screen readers. Pass null on a spinner inside a labelled region. */
  label?: string | null;
}

const SIZE: Record<NonNullable<SpinnerProps["size"]>, string> = {
  sm: "size-4 border-2",
  md: "size-6 border-2",
  lg: "size-10 border-[3px]",
};

/**
 * An indeterminate spinner.
 *
 * A ring with one coloured edge rather than a rotating glyph, so it reads at
 * 16px where an icon turns to mush. It honours reduced motion by holding
 * still — a static three-quarter ring still reads as "working", and the
 * `role="status"` is what actually announces it.
 */
export function Spinner({ size = "md", className, label }: SpinnerProps) {
  const t = useTranslations("common");
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <span
        aria-hidden
        className={cn(
          "inline-block animate-spin rounded-full border-surface-line border-t-brand motion-reduce:animate-none",
          SIZE[size],
        )}
      />
      {label === null ? null : <span className="sr-only">{label ?? t("loading")}</span>}
    </span>
  );
}

/** A spinner centred in its container, for a whole panel that is loading. */
export function SpinnerBlock({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  const t = useTranslations("common");
  return (
    <div
      className={cn(
        "flex min-h-[40vh] w-full flex-col items-center justify-center gap-3",
        className,
      )}
    >
      <Spinner size="lg" label={null} />
      <p role="status" className="text-sm font-medium text-content-subtle">
        {label ?? t("loading")}
      </p>
    </div>
  );
}
