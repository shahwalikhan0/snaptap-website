import type { ReactNode } from "react";
import { cn } from "@/app/utils/cn";

interface AdminPageProps {
  children: ReactNode;
  /** Classes for the inner column, e.g. `space-y-6`. Not for width or padding. */
  className?: string;
}

/**
 * The frame every signed-in page sits in: the gutter around the content and
 * one content width.
 *
 * Each page used to set these itself, and they drifted — inventory and
 * insights capped the column at `max-w-7xl`, product detail, billing and
 * profile at `max-w-5xl`. On a wide screen the narrower pages sat in a
 * smaller centred column, so their left edge jumped as you moved between
 * pages and they looked padded out. The inventory's spacing is the one kept.
 *
 * A page that reads better narrower (a form) narrows its own content inside
 * this; the frame and the left edge stay put.
 */
export function AdminPage({ children, className }: AdminPageProps) {
  return (
    <div className="px-4 pt-8 pb-20 sm:px-8 lg:px-12">
      <div className={cn("mx-auto max-w-7xl", className)}>{children}</div>
    </div>
  );
}
