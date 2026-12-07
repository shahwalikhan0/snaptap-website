import { ReactNode } from "react";
import { cn } from "@/app/utils/cn";

interface PageHeaderProps {
  title: string;
  /** One line under the title. Keep it factual — it is not a tagline. */
  subtitle?: ReactNode;
  /** Top-right action area. One primary action, or an action plus a menu. */
  actions?: ReactNode;
  className?: string;
}

/**
 * The title block every admin screen opens with.
 *
 * Before this existed each screen rolled its own and they disagreed: `h1` at
 * `text-heading` on inventory, `text-3xl` on manage-profile, `text-2xl
 * sm:text-3xl` on billing. They are one size now.
 *
 * The action sits beside the title rather than above the content, which keeps
 * it on the same baseline as the thing it acts on and stops it competing
 * with the section tabs underneath.
 */
export function PageHeader({
  title,
  subtitle,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-heading font-bold text-content">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-content-muted">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
