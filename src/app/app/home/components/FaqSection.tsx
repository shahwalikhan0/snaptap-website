import Link from "next/link";
import type { ReactNode } from "react";

import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

/**
 * The four questions that stand between a visitor and the trial. Prices are
 * not repeated here: they live on the pricing page, which reads them from the
 * server, so this can never quote a stale number.
 */
const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: "Do my customers need to install an app?",
    a: "No. A QR code or link opens the product in the phone's browser, and from there in AR, on iPhone and on Android.",
  },
  {
    q: "What do I need to scan products?",
    a: "An iPhone with a LiDAR sensor (the Pro models) and the SnapTap app. You walk around the product; the 3D model is built and processed for you.",
  },
  {
    q: "Can I put AR on my own website?",
    a: (
      <>
        Yes. Every product has its own link you can add to a product page, or
        embed the viewer. The{" "}
        <Link href="/app/docs" className="font-medium text-brand-text hover:underline underline-offset-4">
          docs
        </Link>{" "}
        show how.
      </>
    ),
  },
  {
    q: "How much does it cost?",
    a: (
      <>
        Every plan starts with a 7-day free trial, and you don&apos;t need a
        card to start it. Plans are priced by how many products you keep in AR and
        how often they&apos;re viewed;{" "}
        <Link href="/app/pricing" className="font-medium text-brand-text hover:underline underline-offset-4">
          see pricing
        </Link>
        .
      </>
    ),
  },
];

export function FaqSection() {
  return (
    <section className="border-t border-surface-line bg-surface-card py-20 sm:py-28">
      <div className={`${pageContainer} grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
        <SectionHeading align="left" eyebrow="Questions" title="Good to know" />
        <div className="divide-y divide-surface-line border-y border-surface-line">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-content [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="text-xl leading-none text-content-subtle transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 pr-8 text-sm leading-relaxed text-content-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
