"use client";

import Image from "next/image";
import { LanguageSwitcher } from "../LanguageSwitcher";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { LEGAL_BUSINESS_NAME } from "@/app/utils/site";

const ModelViewer = dynamic(() => import("../ModelViewerWrapper"), { ssr: false });

/** Where the header's one link goes: the other side of sign in / sign up. */
export interface AuthSwitch {
  prompt: string;
  label: string;
  href: string;
}

const POINTS = [
  { icon: "solar:box-minimalistic-linear", key: "scan" },
  { icon: "solar:qr-code-linear", key: "share" },
  { icon: "solar:chart-2-linear", key: "analytics" },
] as const;

/**
 * The frame every sign-in, sign-up and password page shares.
 *
 * These pages used to sit under the marketing navbar, which put Home /
 * Pricing / Product / Docs plus a "Login" and a "Join Now" over a page whose
 * only job is the form — a "Login" link on the login page, and a floating bar
 * overlapping the top of the card. Each page also drew its own side panel:
 * a 3D shoe on two of them, an icon in a tinted square on the other two.
 *
 * Now: a slim header with the logo and the one link that matters (Vercel,
 * Linear and Stripe all do this), the form first, and one brand panel on the
 * right from `lg` up. Below `lg` the panel is dropped rather than stacked
 * under the form — on a phone it's a scroll's worth of decoration between the
 * user and the submit button.
 */
export function AuthLayout({
  switchTo,
  children,
}: {
  switchTo?: AuthSwitch;
  children: ReactNode;
}) {
  const t = useTranslations("auth.layout");
  return (
    <div className="grid min-h-dvh bg-surface-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 px-5 sm:px-10">
          <Link href="/" className="flex items-center gap-2 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60">
            <Image src="/assets/icon.png" alt="" width={28} height={28} priority className="size-7 object-contain" />
            <span className="text-[17px] font-semibold tracking-tight text-content">SnapTap</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            {switchTo && (
              <p className="text-sm text-content-muted">
                <span className="hidden sm:inline">{switchTo.prompt} </span>
                <Link href={switchTo.href} className="font-medium text-brand-text hover:underline underline-offset-4">
                  {switchTo.label}
                </Link>
              </p>
            )}
            <LanguageSwitcher compact />
          </div>
        </header>

        <main className="flex flex-1 justify-center px-5 py-8 sm:items-center sm:px-10 sm:py-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>

        <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-5 pb-6 text-xs text-content-subtle sm:px-10">
          <span>© {new Date().getFullYear()} {LEGAL_BUSINESS_NAME}</span>
          <Link href="/navigations/terms" className="hover:text-content-muted">{t("terms")}</Link>
          <Link href="/navigations/privacy" className="hover:text-content-muted">{t("privacy")}</Link>
          <Link href="/navigations/contact" className="hover:text-content-muted">{t("contact")}</Link>
        </footer>
      </div>

      {/* The product itself is the pitch: the same viewer a customer gets. */}
      <aside className="relative hidden overflow-hidden border-s border-surface-line bg-surface-inset lg:flex lg:flex-col lg:justify-center lg:px-14 xl:px-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 -top-24 size-[28rem] rounded-full bg-brand/10 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-lg">
          <div className="aspect-[4/3] w-full">
            <ModelViewer />
          </div>
          <h2 className="mt-6 text-2xl font-semibold tracking-tight text-content xl:text-3xl">
            {t("panelTitle")}
          </h2>
          <ul className="mt-6 space-y-3">
            {POINTS.map((p) => (
              <li key={p.key} className="flex gap-3 text-sm text-content-muted">
                <Icon icon={p.icon} width={20} className="mt-px shrink-0 text-brand-text" />
                <span>{t(`points.${p.key}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

/** Title block every auth form opens with. */
export function AuthHeading({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-8">
      {eyebrow && <p className="mb-2 text-sm font-medium text-brand-text">{eyebrow}</p>}
      <h1 className="text-2xl font-semibold tracking-tight text-content sm:text-[28px]">{title}</h1>
      {children && <p className="mt-2 text-sm leading-relaxed text-content-muted">{children}</p>}
    </div>
  );
}
