"use client";

import Image from "next/image";
import { Icon } from "@iconify/react";

import { ButtonLink } from "../../components/ui";
import { pageContainer } from "../../components/marketing/SectionHeading";

/**
 * The demo QR code: the most convincing thing on the page, and the one a
 * desktop visitor can act on in five seconds. It used to sit at the very
 * bottom inside "How SnapTap Works"; the hero's second button now jumps here.
 *
 * On a touch device a QR code is useless (you can't scan your own screen), so
 * a coarse pointer gets a pointer back to the model at the top, whose AR
 * button opens it in place.
 */
export function TrySection() {
  return (
    <section id="try" className="scroll-mt-28 bg-surface-card pb-20 sm:pb-28">
      <div className={pageContainer}>
        <div className="grid items-center gap-10 overflow-hidden rounded-card border border-surface-line bg-surface-inset p-8 sm:p-12 md:grid-cols-[1fr_auto] md:gap-16">
          <div>
            <p className="mb-3 text-sm font-semibold text-brand-text">Try it yourself</p>
            <h2 className="text-3xl font-semibold tracking-tight text-content sm:text-4xl">
              Put it in your room, right now.
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-content-muted">
              <span className="pointer-coarse:hidden">
                Point your phone&apos;s camera at the code. It opens the same 3D
                model in AR, the way your customers would see your products. No
                app, no sign-up.
              </span>
              <span className="hidden pointer-coarse:inline">
                On your phone already? Tap the AR button on the model at the top
                of this page and place it in the room you&apos;re in. No app, no
                sign-up.
              </span>
            </p>
            <div className="mt-6 hidden pointer-coarse:block">
              <ButtonLink href="#hero" variant="secondary">
                <Icon icon="solar:arrow-up-linear" width={18} />
                Back to the model
              </ButtonLink>
            </div>
          </div>

          <div className="mx-auto rounded-card border border-surface-line bg-surface-card p-4 pointer-coarse:hidden">
            <Image
              src="/assets/qr-code.png"
              alt="QR code that opens a demo 3D model in AR"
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
