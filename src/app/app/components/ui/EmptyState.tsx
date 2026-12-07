import { ReactNode } from "react";
import { Icon } from "@iconify/react";
import { cn } from "@/app/utils/cn";

interface EmptyStateProps {
  icon?: string;
  title: string;
  /** Say what to do next, not just that there is nothing. */
  description?: ReactNode;
  action?: ReactNode;
  /** `card` draws its own panel; `bare` sits inside one. */
  variant?: "card" | "bare";
  className?: string;
}

/**
 * "Nothing here yet."
 *
 * One caveat worth repeating at every call site: guard this on being the
 * first page. `!loading && !rows.length` alone means a stale `?page=9` link
 * replaces the list *and its pagination* with "nothing matches" and leaves
 * no way back.
 */
export function EmptyState({
  icon = "solar:box-minimalistic-linear",
  title,
  description,
  action,
  variant = "card",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "text-center",
        variant === "card"
          ? "rounded-card border border-surface-line bg-surface-card p-12 sm:p-16"
          : "py-12",
        className,
      )}
    >
      <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-brand border border-surface-line bg-surface-inset text-content-subtle">
        <Icon icon={icon} width={26} />
      </div>
      <h3 className="text-base font-bold text-content">{title}</h3>
      {description && (
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-content-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
