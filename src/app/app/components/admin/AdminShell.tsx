"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@iconify/react";
import { Modal } from "antd";

import { useAdmin } from "@/app/hooks/useAdminContext";
import { useApplyTheme } from "@/app/hooks/ThemeProvider";
import { SPRING_DEFAULT } from "@/app/utils/motion";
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
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAdmin();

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
        className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-surface-line lg:block"
        aria-label="Admin navigation"
      >
        <AdminSidebar onSignOut={() => setShowLogoutConfirm(true)} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-surface-line bg-surface-card px-4 lg:hidden">
        <button
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Open navigation"
          aria-expanded={isDrawerOpen}
          className="-ml-2 rounded-full p-2 text-content-muted transition-colors hover:bg-surface-card-hover"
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
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={SPRING_DEFAULT}
              className="fixed inset-y-0 left-0 z-50 w-[260px] border-r border-surface-line lg:hidden"
              aria-label="Admin navigation"
            >
              <AdminSidebar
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

      <main className="lg:pl-[260px]">{children}</main>

      <Modal
        open={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onOk={confirmLogout}
        okText="Sign out"
        cancelText="Stay signed in"
        okButtonProps={{ danger: true }}
        title="Sign out of SnapTap?"
        centered
      >
        <p className="text-content-muted">
          You will need to sign in again to manage your inventory.
        </p>
      </Modal>
    </div>
  );
}
