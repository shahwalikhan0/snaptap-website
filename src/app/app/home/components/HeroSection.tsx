"use client";

import dynamic from "next/dynamic";
import { Icon } from "@iconify/react";

import { ButtonLink } from "../../components/ui";
import { pageContainer } from "../../components/marketing/SectionHeading";

const ModelViewer = dynamic(() => import("../../components/ModelViewerWrapper"), { ssr: false });

const PROOF = [
  "No app for your customers",
  "iPhone and Android",
  "A QR code for every product",
];

/**
 * The headline names the outcome, not the category. It was "SnapTap — The
 * Ultimate AR Product Viewer", with the description set as an `<h2>`: the
 * brand name and a superlative, where a visitor needs to learn in one line
 * what they get. The two buttons are the page's two goals: start a trial, or
 * see it working first (which jumps to the QR code).
 */
export function HeroSection() {
  return (
    <section id="hero" className="relative scroll-mt-0 overflow-hidden bg-surface-card pb-16 pt-28 sm:pb-24 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 size-[40rem] rounded-full bg-brand/10 blur-3xl"
      />
      <div className={`${pageContainer} relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16`}>
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-surface-line bg-surface-card px-3 py-1 text-sm text-content-muted">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            7-day free trial · no card required
          </p>
          <h1 className="mt-5 text-display font-semibold text-content">
            Let customers see your products in their own space.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-content-muted lg:mx-0">
            Scan a product with your iPhone and SnapTap turns it into a
            true-to-scale 3D model. Customers open it in AR from a QR code or a
            link, with nothing to install.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <ButtonLink href="/app/sign-up">Start free trial</ButtonLink>
            {/* Hidden on touch screens: you can't scan your own phone, and
                the model just below has its own AR button. */}
            <ButtonLink href="#try" variant="secondary" className="pointer-coarse:hidden">
              <Icon icon="solar:smartphone-linear" width={18} />
              Try it on your phone
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-content-muted lg:justify-start">
            {PROOF.map((p) => (
              <li key={p} className="flex items-center gap-1.5">
                <Icon icon="solar:check-circle-linear" width={16} className="text-success" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <figure>
          <div className="aspect-[4/3] overflow-hidden rounded-card border border-surface-line bg-surface-inset sm:aspect-square lg:aspect-[4/3.4]">
            <ModelViewer />
          </div>
          <figcaption className="mt-3 flex items-center justify-center gap-1.5 text-sm text-content-subtle">
            <Icon icon="solar:rotate-ccw-linear" width={16} className="shrink-0" />
            <span className="pointer-coarse:hidden">Drag to turn it. This is the viewer your customers get.</span>
            <span className="hidden pointer-coarse:inline">Tap the AR button to place it in your room.</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
