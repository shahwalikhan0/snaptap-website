"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@iconify/react";
import { Modal } from "antd";
import { useLocale, useTranslations } from "next-intl";

import { useAdmin } from "@/app/hooks/useAdminContext";
import { useApplyTheme } from "@/app/hooks/ThemeProvider";
import { SPRING_DEFAULT } from "@/app/utils/motion";
import { cn } from "@/app/utils/cn";
import { AdminSidebar } from "./AdminSidebar";

/**
 * The logged-in app shell: a persistent left rail instead of the marketing
 * navbar.
 *
 * The rail is white and the content sits on `surface-page`, which is the
 * inverse of the reference app's floating-white-panel shell. That is
 * deliberate: our admin screens are grids of white cards, and a white panel
 * behind them erases the card edges. Tinting the content area is what keeps
 * `ProductCard`, the stat cards and the billing table readable without
 * redrawing any of them.
 *
 * Below `lg` the rail becomes an off-canvas drawer behind a sticky top bar —
 * a 260px rail on a phone leaves nothing for the content.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const drawerHidden = useLocale() === "ar" ? "100%" : "-100%";
  const t = useTranslations("dashboard.shell");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAdmin();

  // Sidebar navigation runs in a transition, so the shell knows a route is on
  // its way: the clicked item lights up at once, the rail locks until the new
  // page arrives (a second click can't queue a second navigation), and only
  // the content area dims. Before, nothing changed until the next route's
  // code had loaded — then a full-window overlay covered the rail too.
  const [isNavigating, startNavigation] = useTransition();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const navigate = (href: string) => {
    if (isNavigating || href === pathname) return;
    setPendingHref(href);
    startNavigation(() => router.push(href));
  };

  useEffect(() => {
    if (!isNavigating) setPendingHref(null);
  }, [isNavigating]);

  // Applies `data-theme` to <html> while the shell is mounted and clears it
  // on unmount. Scoped this way because the marketing pages still carry
  // slate-* literals that do not follow a theme — a dark preference must not
  // reach them until they are migrated onto the semantic roles.
  useApplyTheme();

  // Route changes close the drawer. Without this, tapping a destination on a
  // phone navigates behind a drawer that is still covering the screen.
  useEffect(() => {
    setIsDrawerOpen(false);
  }, [pathname]);

  // The drawer is a modal surface: scrolling the page under it is wrong, and
  // Escape has to dismiss it.
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsDrawerOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isDrawerOpen]);

  const confirmLogout = () => {
    logout();
    setShowLogoutConfirm(false);
    router.push("/app/login");
  };

  return (
    <div className="admin-canvas min-h-screen bg-surface-page">
      {/* Desktop rail */}
      <aside
        className="fixed inset-y-0 start-0 z-40 hidden w-[260px] border-e border-surface-line lg:block"
        aria-label={t("adminNav")}
      >
        <AdminSidebar
          navigate={navigate}
          pendingHref={pendingHref}
          onSignOut={() => setShowLogoutConfirm(true)}
        />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-surface-line bg-surface-card px-4 lg:hidden">
        <button
          onClick={() => setIsDrawerOpen(true)}
          aria-label={t("openNav")}
          aria-expanded={isDrawerOpen}
          className="-ms-2 rounded-full p-2 text-content-muted transition-colors hover:bg-surface-card-hover"
        >
          <Icon icon="lucide:menu" width={22} />
        </button>
        <Image
          src="/assets/icon.png"
          alt=""
          width={30}
          height={30}
          className="h-[30px] w-[30px] object-contain"
        />
        <span className="text-sm font-bold tracking-tight text-content">
          SnapTap
        </span>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
            />
            <motion.aside
              // Slides in from the reading-start edge: the right in Arabic.
              initial={{ x: drawerHidden }}
              animate={{ x: 0 }}
              exit={{ x: drawerHidden }}
              transition={SPRING_DEFAULT}
              className="fixed inset-y-0 start-0 z-50 w-[260px] border-e border-surface-line lg:hidden"
              aria-label={t("adminNav")}
            >
              <AdminSidebar
                navigate={navigate}
                pendingHref={pendingHref}
                onNavigate={() => setIsDrawerOpen(false)}
                onSignOut={() => {
                  setIsDrawerOpen(false);
                  setShowLogoutConfirm(true);
                }}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Indeterminate bar along the top of the content area only. */}
      {isNavigating && (
        <div
          role="progressbar"
          aria-label={t("loadingPage")}
          className="fixed inset-x-0 top-14 z-30 h-0.5 overflow-hidden bg-brand-subtle lg:start-[260px] lg:top-0"
        >
          <div className="h-full w-1/3 animate-[nav-progress_1.1s_ease-in-out_infinite] rounded-full bg-brand" />
        </div>
      )}

      <main
        aria-busy={isNavigating}
        className={cn(
          "transition-opacity duration-200 lg:ps-[260px]",
          isNavigating && "pointer-events-none opacity-60",
        )}
      >
        {children}
      </main>

      <Modal
        open={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onOk={confirmLogout}
        okText={t("signOut")}
        cancelText={t("staySignedIn")}
        okButtonProps={{ danger: true }}
        title={t("signOutTitle")}
        centered
      >
        <p className="text-content-muted">
          {t("signOutBody")}
        </p>
      </Modal>
    </div>
  );
}
