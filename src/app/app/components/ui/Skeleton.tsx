import { cn } from "@/app/utils/cn";

interface SkeletonProps {
  className?: string;
  /** Renders a circle. For avatars. */
  circle?: boolean;
}

/**
 * A loading placeholder.
 *
 * `animate-pulse` on a `bg-surface-line` block was written out by hand in
 * seven files. The rule that kept being missed is the one in the comment
 * below: a skeleton has to be the size of what replaces it, or the page
 * jumps when the data lands and the skeleton has made things worse.
 *
 * Marked `aria-hidden` and given no text: a screen reader should hear the
 * region's own busy state, not a list of empty boxes.
 */
export function Skeleton({ className, circle = false }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-pulse bg-surface-line",
        circle ? "rounded-full" : "rounded-brand",
        className,
      )}
    />
  );
}

/**
 * `count` skeleton rows at the height of a real row.
 *
 * Size it from the component it stands in for — `SkeletonList` defaults to
 * 72px because that is `ProductCard`'s height, not because 72 looked right.
 */
export function SkeletonList({
  count = 4,
  rowClassName = "h-[72px]",
  className,
}: {
  count?: number;
  rowClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={cn("rounded-card", rowClassName)} />
      ))}
    </div>
  );
}
