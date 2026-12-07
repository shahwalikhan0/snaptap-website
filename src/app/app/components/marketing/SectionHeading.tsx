import type { ReactNode } from "react";
import { cn } from "@/app/utils/cn";

/** The page's horizontal frame: one column width for every section. */
export const pageContainer = "mx-auto w-full max-w-6xl px-5 sm:px-8";

/**
 * Eyebrow, title and one sentence: the opening of every section on the home and product pages, so
 * they read as one site rather than a stack of separate designs.
 */
export function SectionHeading({
  eyebrow,
  title,
  children,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl", className)}>
      {eyebrow && <p className="mb-3 text-sm font-semibold text-brand-text">{eyebrow}</p>}
      <h2 className="text-3xl font-semibold tracking-tight text-content sm:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-lg leading-relaxed text-content-muted">{children}</p>}
    </div>
  );
}
