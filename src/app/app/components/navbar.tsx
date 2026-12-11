"use client";

import Image from "next/image";
import { LanguageSwitcher } from "./LanguageSwitcher";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { useAdmin } from "@/app/hooks/useAdminContext";
import { cn } from "@/app/utils/cn";

/**
 * No "Home": the logo is the way home, as on every site people already use.
 * It was the fourth of four items and the only one that duplicated something
 * else in the bar.
 */
const NAV = [
  { key: "product", href: "/app/product" },
  { key: "pricing", href: "/app/pricing" },
  { key: "docs", href: "/app/docs" },
] as const;

const isCurrent = (pathname: string | null, href: string) =>
  pathname === href || !!pathname?.startsWith(`${href}/`);

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60";

const primaryCta = cn(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-brand px-4 py-2 text-sm font-semibold text-content-on-brand transition-colors hover:bg-brand-hover",
  focusRing,
);

/**
 * The public site's header: a floating bar over the marketing pages.
 *
 * What changed from the previous one, and why:
 * - **Links are links.** Every item was a `<button>` calling `router.push`,
 *   so nothing could be opened in a new tab, nothing was prefetched, and
 *   crawlers saw no navigation. Now `<Link>`, with `aria-current="page"`.
 * - **The logo carries the name.** It was the cube alone; the wordmark is
 *   what makes it recognisable at a glance (the footer already pairs them).
 * - **Logo / nav / actions on a three-column grid**, so the nav sits in the
 *   middle of the bar instead of hugging the logo with a gap to the buttons.
 * - **"Start free trial", not "Join Now".** It says what you get and matches
 *   the pricing page's buttons; "Sign in" replaces "Login".
 * - **Signed in, one button: Dashboard.** It used to swap in Inventory /
 *   Insights / Docs and an account menu with its own sign-out modal — a
 *   second copy of the admin rail. The rail is where those live.
 * - **It doesn't move.** It shrank its padding on scroll and the logo and
 *   buttons scaled on hover; NN/g's sticky-header guidance is to leave the
 *   bar still. Its hairline border uses the surface line instead of
 *   `white/40`, which vanished against the white page.
 * - **Mobile:** the primary action stays in the bar, the menu holds the rest,
 *   and nothing appears in both. Esc and an outside click close it.
 *
 * The sign-in, sign-up and password pages don't use this at all — they have
 * their own slim header (`auth/AuthLayout`).
 */
const Navbar = () => {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { isLoggedIn, isInitialized } = useAdmin();
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <nav
        ref={navRef}
        aria-label={t("mainLabel")}
        className="pointer-events-auto mx-auto max-w-7xl rounded-card border border-surface-line bg-surface-card/95 shadow-popover backdrop-blur-md supports-[backdrop-filter]:bg-surface-card/90"
      >
        {/* Flex on phones, where there is no centre column and two equal
            halves would squeeze the actions over the logo. */}
        <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-5 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4">
          <Link
            href="/"
            onClick={close}
            className={cn("flex w-fit items-center gap-2 rounded-control", focusRing)}
          >
            <Image
              src="/assets/icon.png"
              alt=""
              width={28}
              height={28}
              priority
              className="size-7 object-contain"
            />
            <span className="text-[17px] font-semibold tracking-tight text-content max-[359px]:sr-only">
              SnapTap
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const current = isCurrent(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                      focusRing,
                      current
                        ? "bg-surface-inset text-content"
                        : "text-content-muted hover:bg-surface-card-hover hover:text-content",
                    )}
                  >
                    {t(`links.${item.key}`)}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <LanguageSwitcher compact />
            {/* Held back until the session cookie has been read, so a
                signed-in visitor doesn't see "Start free trial" flip to
                "Dashboard" a frame later. */}
            {isInitialized &&
              (isLoggedIn ? (
                <Link href="/app/inventory" className={primaryCta}>
                  {t("dashboard")}
                  <Icon className="rtl:-scale-x-100" icon="solar:arrow-right-linear" width={16} />
                </Link>
              ) : (
                <>
                  <Link
                    href="/app/login"
                    className={cn(
                      "hidden rounded-full px-3.5 py-2 text-sm font-medium text-content-muted transition-colors hover:bg-surface-card-hover hover:text-content sm:inline-flex",
                      focusRing,
                    )}
                  >
                    {t("signIn")}
                  </Link>
                  <Link href="/app/sign-up" className={primaryCta}>
                    {t("startTrial")}
                  </Link>
                </>
              ))}

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? t("closeMenu") : t("openMenu")}
              className={cn(
                "-me-1 flex size-10 items-center justify-center rounded-full text-content transition-colors hover:bg-surface-card-hover md:hidden",
                focusRing,
              )}
            >
              <Icon icon={open ? "solar:close-linear" : "solar:hamburger-menu-linear"} width={22} />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id="site-menu"
              initial={reduceMotion ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="border-t border-surface-line px-2 pb-3 pt-2 md:hidden"
            >
              <ul>
                {NAV.map((item) => {
                  const current = isCurrent(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={close}
                        aria-current={current ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-control px-3 py-3 text-base font-medium transition-colors",
                          focusRing,
                          current
                            ? "bg-surface-inset text-content"
                            : "text-content-muted hover:bg-surface-card-hover hover:text-content",
                        )}
                      >
                        {t(`links.${item.key}`)}
                        <Icon icon="solar:alt-arrow-right-linear" width={18} className="rtl:-scale-x-100 text-content-subtle" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {isInitialized && !isLoggedIn && (
                <Link
                  href="/app/login"
                  onClick={close}
                  className={cn(
                    "mt-2 flex w-full items-center justify-center rounded-full border border-surface-line-strong px-4 py-2.5 text-sm font-semibold text-content transition-colors hover:bg-surface-card-hover sm:hidden",
                    focusRing,
                  )}
                >
                  {t("signIn")}
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Navbar;
