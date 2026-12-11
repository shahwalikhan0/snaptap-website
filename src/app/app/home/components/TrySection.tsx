"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import { pageContainer } from "../../components/marketing/SectionHeading";

const ModelViewer = dynamic(() => import("../../components/ModelViewerWrapper"), { ssr: false });

/**
 * The demo QR code: the most convincing thing on the page, and the one a
 * desktop visitor can act on in five seconds. It used to sit at the very
 * bottom inside "How SnapTap Works"; the hero's second button now jumps here.
 *
 * On a touch device a QR code is useless (you can't scan your own screen), so
 * a coarse pointer gets the model itself, whose AR button opens it in place.
 * That model used to be the hero's, at the top of the page, and this section
 * pointed back up to it; the page now opens with the scroll story instead, so
 * the one interactive model lives here, next to the words that explain it.
 */
export function TrySection() {
  const t = useTranslations("home.try");
  return (
    <section id="try" className="scroll-mt-28 bg-surface-card pb-20 pt-16 sm:pb-28 sm:pt-20">
      <div className={pageContainer}>
        <div className="grid items-center gap-10 overflow-hidden rounded-card border border-surface-line bg-surface-inset p-8 sm:p-12 md:grid-cols-[1fr_auto] md:gap-16">
          <div>
            <p className="mb-3 text-sm font-semibold text-brand-text">{t("eyebrow")}</p>
            <h2 className="text-3xl font-semibold tracking-tight text-content sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-content-muted">
              <span className="pointer-coarse:hidden">
                {t("bodyPointer")}
              </span>
              <span className="hidden pointer-coarse:inline">
                {t("bodyTouch")}
              </span>
            </p>
            <div className="mt-6 hidden aspect-square w-full overflow-hidden rounded-card border border-surface-line bg-surface-card pointer-coarse:block">
              <ModelViewer />
            </div>
          </div>

          <div className="mx-auto rounded-card border border-surface-line bg-surface-card p-4 pointer-coarse:hidden">
            <Image
              src="/assets/qr-code.png"
              alt={t("qrAlt")}
              width={200}
              height={200}
              className="size-44 sm:size-52"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
