"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { useAdmin } from "@/app/hooks/useAdminContext";
import { cn } from "@/app/utils/cn";
import { Spinner } from "@/app/app/components/ui";
import { ADMIN_NAV_GROUPS } from "./adminNav";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "../LanguageSwitcher";

interface AdminSidebarProps {
  /** Routes through the shell, which tracks the pending navigation. */
  navigate: (href: string) => void;
  /** Where a navigation is heading, while it is under way; else null. */
  pendingHref: string | null;
  /** Called after any navigation, so the mobile drawer can close itself. */
  onNavigate?: () => void;
  onSignOut: () => void;
}

/**
 * The rail's contents. Rendered twice — once fixed on `lg`, once inside the
 * mobile drawer — so it holds no layout of its own beyond filling its parent.
 */
export function AdminSidebar({ navigate, pendingHref, onNavigate, onSignOut }: AdminSidebarProps) {
  const pathname = usePathname();
  const { Admin } = useAdmin();
  const busy = pendingHref !== null;
  const t = useTranslations("dashboard");

  const go = (href: string) => {
    navigate(href);
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col bg-surface-rail">
      {/* Brand */}
      <button
        onClick={() => go("/")}
        disabled={busy}
        className="flex h-16 shrink-0 items-center gap-2 px-5 text-start disabled:cursor-wait"
        aria-label={t("shell.home")}
      >
        <Image
          src="/assets/icon.png"
          alt=""
          width={36}
          height={36}
          priority
          className="h-9 w-9 object-contain"
        />
        <span className="text-[15px] font-bold tracking-tight text-content">
          SnapTap
        </span>
      </button>

      {/* Destinations */}
      <nav aria-busy={busy} className="flex-1 overflow-y-auto px-3 pb-4">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.labelKey ?? "root"} className="mb-5">
            {group.labelKey && (
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-content-subtle">
                {t(`nav.${group.labelKey}`)}
              </p>
            )}
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                // startsWith, not ===, so /app/inventory/42 keeps Inventory lit.
                // While a navigation is under way, its target is the one lit:
                // the click shows up at once, not when the page arrives.
                const isPending = pendingHref === item.href;
                const isActive =
                  !item.external &&
                  (busy ? isPending : !!pathname?.startsWith(item.href));

                const rowClass = cn(
                  "flex items-center gap-2.5 rounded-full px-3 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-brand-subtle text-brand-text"
                    : "text-content-muted hover:bg-surface-rail-hover hover:text-content",
                );
                const iconClass = cn(
                  "shrink-0",
                  isActive ? "text-brand-text" : "text-content-subtle",
                );

                // An external destination is a real <a> so the browser's own
                // "open in new tab" affordances work on it; routing it through
                // router.push() would defeat target="_blank".
                if (item.external) {
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onNavigate}
                      className={rowClass}
                    >
                      <Icon icon={item.icon} width={19} className={iconClass} />
                      {t(`nav.${item.labelKey}`)}
                      <Icon
                        icon="mdi:open-in-new"
                        width={13}
                        className="ms-auto text-content-disabled"
                      />
                    </a>
                  );
                }

                return (
                  <button
                    key={item.href}
                    onClick={() => go(item.href)}
                    aria-current={isActive && !busy ? "page" : undefined}
                    disabled={busy}
                    className={cn(rowClass, "disabled:cursor-wait", busy && !isPending && "opacity-60")}
                  >
                    <Icon icon={item.icon} width={19} className={iconClass} />
                    {t(`nav.${item.labelKey}`)}
                    {isPending && <Spinner size="sm" label={null} className="ms-auto" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Account */}
      <div className="shrink-0 border-t border-surface-line p-3">
        <div className="mb-2 flex items-center gap-2 px-1">
          <div className="min-w-0 flex-1">
            <ThemeToggle />
          </div>
          <LanguageSwitcher compact />
        </div>
        {/* No showcase link here: the rail lists destinations, and the
            showcase is a preview of the inventory, so it stays as the
            inventory header's own action rather than appearing twice. */}
        <div className="flex items-center gap-2.5 rounded-full px-3 py-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-content-on-brand">
            <Icon icon="solar:user-bold" width={17} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-content">
              {Admin?.username}
            </p>
            <p className="truncate text-xs text-content-subtle" dir="ltr">{Admin?.email}</p>
          </div>
          <button
            onClick={onSignOut}
            aria-label={t("shell.signOut")}
            title={t("shell.signOut")}
            className="shrink-0 rounded-full p-1.5 text-content-subtle transition-colors hover:bg-danger-subtle hover:text-danger-text"
          >
            <Icon icon="solar:logout-3-linear" width={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
