"use client";

import { Icon } from "@iconify/react";
import { ButtonLink } from "../components/ui";
import { pageContainer } from "../components/marketing/SectionHeading";
import { DUNS_NUMBER, LEGAL_BUSINESS_NAME, REGISTERED_ADDRESS } from "@/app/utils/site";

const FACTS = [
  { label: "Registered name", value: LEGAL_BUSINESS_NAME },
  { label: "D-U-N-S number", value: DUNS_NUMBER },
  { label: "Registered office", value: REGISTERED_ADDRESS },
];

/**
 * About Solara, the company behind SnapTap.
 *
 * Same words as before, new frame. It had blurred colour blobs, a dash and
 * spaced capitals over a two-colour headline split across lines, the product
 * described in an italic quote, a black pill for the registration number and
 * "SERVING GLOBALLY" as a closing line, all fading in on load. Now: the
 * headline, two short columns of story, the mission, and the registration
 * details as a plain list a partner can copy from.
 */
export default function AboutUsPage() {
  return (
    <div className="bg-surface-card pb-20 pt-28 sm:pb-28 sm:pt-36">
      <div className={pageContainer}>
        <header className="max-w-3xl">
          <p className="mb-3 text-sm font-semibold text-brand-text">About</p>
          <h1 className="text-4xl font-semibold tracking-tight text-content sm:text-5xl">
            We&apos;re Solara. We make digital products feel real.
          </h1>
        </header>

        <div className="mt-12 grid gap-10 border-t border-surface-line pt-12 md:grid-cols-2 md:gap-16">
          <div className="space-y-5 text-lg leading-relaxed text-content-muted">
            <p>
              We&apos;re a group of builders and problem-solvers who believe
              technology should solve something, not just look clever.
            </p>
            <p>
              Shopping online has one big flaw: you can&apos;t touch the thing,
              or see how big it really is. We started Solara to close that gap
              with 3D engineering and modern software.
            </p>
          </div>
          <div className="rounded-card border border-surface-line bg-surface-inset p-6 sm:p-8">
            <Icon icon="solar:target-linear" width={28} className="text-brand-text" />
            <h2 className="mt-4 text-xl font-semibold text-content">Our mission</h2>
            <p className="mt-2 leading-relaxed text-content-muted">
              Help brands move past flat photos, and give their customers the
              confidence to buy by seeing products in their own space.
            </p>
          </div>
        </div>

        <section className="mt-16 grid gap-6 border-t border-surface-line pt-12 md:grid-cols-[1fr_2fr] md:gap-16">
          <div>
            <p className="text-sm font-semibold text-brand-text">Our product</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-content">SnapTap</h2>
          </div>
          <div>
            <p className="text-lg leading-relaxed text-content-muted">
              SnapTap is how we bring this to life. It takes the complexity out
              of 3D: you scan a product with an iPhone, we handle the heavy
              lifting, and your customers see it in AR within minutes.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/app/product">See how it works</ButtonLink>
              <ButtonLink href="/navigations/contact" variant="secondary">
                Contact us
              </ButtonLink>
            </div>
          </div>
        </section>

        <section className="mt-16 border-t border-surface-line pt-12">
          <h2 className="text-lg font-semibold text-content">Company details</h2>
          <p className="mt-1 text-sm text-content-muted">
            For partners and enterprise customers.
          </p>
          <dl className="mt-6 grid gap-px overflow-hidden rounded-card border border-surface-line bg-surface-line sm:grid-cols-3">
            {FACTS.map((f) => (
              <div key={f.label} className="bg-surface-card p-5">
                <dt className="text-sm text-content-muted">{f.label}</dt>
                <dd className="mt-1 font-medium text-content">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
