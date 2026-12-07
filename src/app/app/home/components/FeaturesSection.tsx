"use client";

import { Icon } from "@iconify/react";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

/**
 * Only what the product does today. The old page promised "QR scans, session
 * durations and conversion attribution… in real time"; Insights counts AR
 * views per product, so that is what this says.
 */
const FEATURES = [
  {
    icon: "solar:ruler-angular-linear",
    title: "True to scale",
    text: "Models open at real size, so a customer sees exactly how much room it takes.",
  },
  {
    icon: "solar:smartphone-2-linear",
    title: "No app to install",
    text: "AR opens straight from the phone's camera or browser, on iPhone and Android.",
  },
  {
    icon: "solar:qr-code-linear",
    title: "A QR code for every product",
    text: "Made for you with each upload, ready to print on tags, menus and packaging.",
  },
  {
    icon: "solar:link-round-linear",
    title: "Share or embed",
    text: "Every product has its own link for your site, social posts, email or WhatsApp.",
  },
  {
    icon: "solar:widget-5-linear",
    title: "One dashboard",
    text: "Edit products, hide them from customers or make them live again, in one place.",
  },
  {
    icon: "solar:chart-2-linear",
    title: "AR view insights",
    text: "See how often each product is opened in AR, and how that compares with the period before.",
  },
];

export function FeaturesSection() {
  return (
    <section className="border-t border-surface-line bg-surface-card py-20 sm:py-28">
      <div className={pageContainer}>
        <SectionHeading eyebrow="Features" title="Everything you need to sell in AR" />

        <dl className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-brand bg-brand-subtle text-brand-text">
                <Icon icon={f.icon} width={22} />
              </div>
              <div>
                <dt className="font-semibold text-content">{f.title}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-content-muted">{f.text}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
