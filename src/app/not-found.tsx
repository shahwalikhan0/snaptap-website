import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "./app/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const PLACES = [
  { key: "howItWorks", href: "/app/product" },
  { key: "pricing", href: "/app/pricing" },
  { key: "docs", href: "/app/docs" },
  { key: "contact", href: "/navigations/contact" },
] as const;

/**
 * Every unknown URL. Without this file Next served its default: "404 | This
 * page could not be found." in white on black, with no logo and no way back.
 * Now it says what happened in plain words and offers the places people were
 * most likely looking for (the usual 404 advice: a clear message, the site's
 * identity, and somewhere to go).
 */
export default async function NotFound() {
  const t = await getTranslations("nav.notFound");
  return (
    <div className="flex min-h-dvh flex-col bg-surface-card">
      <header className="flex h-16 items-center px-5 sm:px-10">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          <Image src="/assets/icon.png" alt="" width={28} height={28} className="size-7 object-contain" />
          <span className="text-[17px] font-semibold tracking-tight text-content">SnapTap</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-md text-center">
          <p className="text-sm font-semibold text-brand-text">404</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-content sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-4 text-content-muted">
            {t("body")}
          </p>
          <div className="mt-8 flex justify-center">
            <ButtonLink href="/">{t("home")}</ButtonLink>
          </div>
          <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-surface-line pt-6 text-sm">
            {PLACES.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="font-medium text-content-muted hover:text-content">
                  {t(`places.${p.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
