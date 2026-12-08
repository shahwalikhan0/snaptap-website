import Link from "next/link";
import type { ReactNode } from "react";
import { CURRENCY_CODE } from "@/app/utils/currency";
import { SectionHeading, pageContainer } from "@/app/app/components/marketing/SectionHeading";

const link = "font-medium text-brand-text hover:underline underline-offset-4";

/**
 * The questions that stand between a visitor and a plan. No figures here:
 * every price and rate is on the cards above, read from the server, so this
 * can never quote a stale number.
 */
const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: "What counts as a view?",
    a: "A view is a customer opening one of your products in the 3D and AR viewer. Each plan includes a number of views a month; past that, each view is billed at the per-view rate on the plan's card.",
  },
  {
    q: "What happens when the trial ends?",
    a: "The trial lasts 7 days and needs no card. To keep your products live after that, add a card and choose a plan from your dashboard.",
  },
  {
    q: "Can I change or cancel my plan?",
    a: (
      <>
        Yes, from the subscription page in your dashboard, at any time. Fees
        already charged aren&apos;t refunded; the{" "}
        <Link href="/navigations/refunds" className={link}>
          refund and cancellation policy
        </Link>{" "}
        has the details.
      </>
    ),
  },
  {
    q: "What currency are prices in?",
    a: (
      <>
        US dollars ({CURRENCY_CODE}), for plans and per-view rates alike.
        Subscriptions are governed by our{" "}
        <Link href="/navigations/terms" className={link}>
          Terms &amp; Conditions
        </Link>
        .
      </>
    ),
  },
];

export function PricingFaq() {
  return (
    <section className="border-t border-surface-line py-20 sm:py-24">
      <div className={`${pageContainer} grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
        <SectionHeading align="left" eyebrow="Questions" title="Before you choose" />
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
