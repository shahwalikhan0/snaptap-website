"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import Cookies from "js-cookie";
import { Dropdown } from "antd";
import { cn } from "@/app/utils/cn";
import { LOCALES, LOCALE_COOKIE, LOCALE_NAMES, type Locale } from "@/i18n/config";

/**
 * The header language control. Saves the choice in the NEXT_LOCALE cookie and
 * re-renders the current page on the server in the new language — the URL
 * doesn't change.
 *
 * Each language is listed in itself ("العربية", not "Arabic"), so someone who
 * can't read the current language can still find theirs.
 */
export function LanguageSwitcher({
  className,
  compact = false,
}: {
  className?: string;
  /** Icon plus short code only, for tight headers. */
  compact?: boolean;
}) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const t = useTranslations("common");
  const [pending, startTransition] = useTransition();

  const choose = (next: Locale) => {
    if (next === locale) return;
    Cookies.set(LOCALE_COOKIE, next, { expires: 365, sameSite: "lax", path: "/" });
    startTransition(() => router.refresh());
  };

  return (
    <Dropdown
      trigger={["click"]}
      menu={{
        selectable: true,
        selectedKeys: [locale],
        items: LOCALES.map((l) => ({
          key: l,
          label: (
            <span lang={l} dir={l === "ar" ? "rtl" : "ltr"}>
              {LOCALE_NAMES[l]}
            </span>
          ),
        })),
        onClick: ({ key }) => choose(key as Locale),
      }}
    >
      <button
        type="button"
        aria-label={t("language")}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-content-muted transition-colors hover:bg-surface-inset hover:text-content focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15",
          pending && "opacity-60",
          className,
        )}
      >
        <Icon icon="solar:global-linear" width={18} aria-hidden />
        <span>{compact ? locale.toUpperCase() : LOCALE_NAMES[locale]}</span>
      </button>
    </Dropdown>
  );
}
