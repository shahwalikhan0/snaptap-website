import type { ReactNode } from "react";
import { cn } from "@/app/utils/cn";

interface SettingsCardProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Left side of the footer bar: what saving does, or a constraint. */
  footerNote?: ReactNode;
  /** Right side of the footer bar: the card's one save action. */
  footerAction?: ReactNode;
  tone?: "default" | "danger";
  /** Wraps the card in a <form> so Enter in a field submits it. */
  onSubmit?: () => void;
}

/**
 * One group of settings with its own save, the pattern Vercel, GitHub and
 * Linear settings pages share: title and a line of context on top, fields in
 * the body, and a footer bar with a note on the left and the action on the
 * right. Each card saves only itself, so changing a password doesn't also
 * resubmit a bio, and an error lands next to the thing that caused it.
 *
 * It replaces one long column with a single "Save All Changes" button at the
 * bottom that saved the profile and the password together.
 */
export function SettingsCard({
  title,
  description,
  children,
  footerNote,
  footerAction,
  tone = "default",
  onSubmit,
}: SettingsCardProps) {
  const danger = tone === "danger";
  const body = (
    <>
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <h2 className={cn("text-base font-semibold", danger ? "text-danger-text" : "text-content")}>
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-content-muted">{description}</p>}
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
      {(footerNote || footerAction) && (
        <div
          className={cn(
            "flex flex-col gap-3 border-t px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6",
            danger ? "border-danger-line bg-danger-subtle/40" : "border-surface-line bg-surface-inset",
          )}
        >
          <p className="text-xs text-content-subtle">{footerNote}</p>
          {footerAction && <div className="flex shrink-0 justify-end gap-2">{footerAction}</div>}
        </div>
      )}
    </>
  );

  const shell = cn(
    "overflow-hidden rounded-card border bg-surface-card",
    danger ? "border-danger-line" : "border-surface-line",
  );

  return onSubmit ? (
    <form
      className={shell}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      {body}
    </form>
  ) : (
    <section className={shell}>{body}</section>
  );
}
