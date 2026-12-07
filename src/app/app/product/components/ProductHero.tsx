import { Icon } from "@iconify/react";

import { ButtonLink } from "../../components/ui";
import { pageContainer } from "../../components/marketing/SectionHeading";

/** The four parts of the product, in the order a product moves through them. */
const TOUR = [
  { href: "#capture", icon: "solar:camera-linear", label: "Capture", text: "Scan it with your iPhone" },
  { href: "#manage", icon: "solar:widget-5-linear", label: "Manage", text: "Run it from one dashboard" },
  { href: "#share", icon: "solar:qr-code-linear", label: "Share", text: "QR code, link or embed" },
  { href: "#customers", icon: "solar:smartphone-linear", label: "Your customers", text: "AR with nothing to install" },
];

/**
 * The home page sells the outcome; this page answers "what exactly do I get".
 * So the hero is short and its second half is a table of contents: four
 * cards that jump to the four parts of the product.
 */
export function ProductHero() {
  return (
    <section className="relative overflow-hidden bg-surface-card pb-16 pt-28 sm:pb-20 sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 size-[36rem] rounded-full bg-brand/10 blur-3xl"
      />
      <div className={`${pageContainer} relative`}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-brand-text">The product</p>
          <h1 className="mt-4 text-display font-semibold text-content">
            Everything it takes to put a product in AR.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-content-muted">
            Scan it with the SnapTap iPhone app, manage it from your dashboard,
            and share it with a QR code or a link. Your customers open it on
            iPhone or Android with nothing to install.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/app/sign-up">Start free trial</ButtonLink>
            <ButtonLink href="/app/pricing" variant="secondary">
              See pricing
            </ButtonLink>
          </div>
        </div>

        <nav aria-label="On this page" className="mt-14 sm:mt-16">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {TOUR.map((t) => (
              <li key={t.href}>
                <a
                  href={t.href}
                  className="group flex h-full flex-col gap-3 rounded-card border border-surface-line bg-surface-card p-4 transition-colors hover:border-surface-line-strong hover:bg-surface-inset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 sm:p-5"
                >
                  <span className="flex size-10 items-center justify-center rounded-control bg-brand-subtle text-brand-text">
                    <Icon icon={t.icon} width={20} />
                  </span>
                  <span>
                    <span className="flex items-center gap-1 font-medium text-content">
                      {t.label}
                      <Icon
                        icon="solar:arrow-down-linear"
                        width={14}
                        className="text-content-subtle transition-transform group-hover:translate-y-0.5"
                      />
                    </span>
                    <span className="mt-0.5 block text-sm text-content-muted">{t.text}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
