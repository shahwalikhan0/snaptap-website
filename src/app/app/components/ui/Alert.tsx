import { ReactNode } from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { cn } from "@/app/utils/cn";

type Tone = "info" | "success" | "warning" | "danger" | "neutral";

interface AlertProps {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  /** Buttons or links under the body. */
  actions?: ReactNode;
  /** Shows a dismiss control. Omit it and the alert is persistent. */
  onDismiss?: () => void;
  /** Overrides the tone's default icon. Pass `null` for no icon. */
  icon?: string | null;
  className?: string;
}

/**
 * A persistent inline message.
 *
 * Not a toast — a toast disappears, and every place this replaced needed the
 * message to stay because it carried an action (resend the verification
 * link, update the card, go to sign-in). That was the reasoning already
 * written into `VerifyEmailNotice`; it just was not shared.
 *
 * The fill/text pairs come from the status roles, so each one is already
 * checked for contrast in both themes. Pairing a `-subtle` fill with the
 * solid status colour's text is the trap this avoids: it passes in light and
 * collapses to about 2:1 in dark.
 */
const TONE_CLASSES: Record<Tone, string> = {
  info: "bg-info-subtle border-info-line",
  success: "bg-success-subtle border-success-line",
  warning: "bg-warning-subtle border-warning-line",
  danger: "bg-danger-subtle border-danger-line",
  neutral: "bg-surface-inset border-surface-line",
};

const ICON_CLASSES: Record<Tone, string> = {
  info: "text-info-text",
  success: "text-success-text",
  warning: "text-warning-text",
  danger: "text-danger-text",
  neutral: "text-content-subtle",
};

const DEFAULT_ICONS: Record<Tone, string> = {
  info: "solar:info-circle-linear",
  success: "solar:check-circle-linear",
  warning: "solar:danger-triangle-linear",
  danger: "solar:close-circle-linear",
  neutral: "solar:info-circle-linear",
};

export function Alert({
  tone = "info",
  title,
  children,
  actions,
  onDismiss,
  icon,
  className,
}: AlertProps) {
  const t = useTranslations("dashboard.ui");
  const iconName = icon === null ? null : (icon ?? DEFAULT_ICONS[tone]);

  return (
    <div
      // `status`, not `alert`: `alert` interrupts a screen reader immediately
      // and is for things that need instant attention. These are read in turn.
      role="status"
      className={cn(
        "rounded-card border p-4 sm:p-5",
        TONE_CLASSES[tone],
        className,
      )}
    >
      <div className="flex items-start gap-3">
        {iconName && (
          <Icon
            icon={iconName}
            width={20}
            className={cn("mt-0.5 shrink-0", ICON_CLASSES[tone])}
          />
        )}
        <div className="min-w-0 flex-1">
          {title && (
            <p className="text-sm font-bold text-content">{title}</p>
          )}
          {children && (
            <div
              className={cn(
                "text-sm leading-relaxed text-content-muted",
                title && "mt-1",
              )}
            >
              {children}
            </div>
          )}
          {actions && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {actions}
            </div>
          )}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t("dismiss")}
            className="-me-1 -mt-1 shrink-0 rounded-full p-1.5 text-content-subtle transition-colors hover:bg-surface-card-hover hover:text-content"
          >
            <Icon icon="lucide:x" width={16} />
          </button>
        )}
      </div>
    </div>
  );
}
