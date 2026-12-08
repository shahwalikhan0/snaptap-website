"use client";

import dynamic from "next/dynamic";

import { PricingHero } from "./components/PricingHero";
import { PricingFaq } from "./components/PricingFaq";
import { PricingCTA } from "./components/PricingCTA";

const PricingComponent = dynamic(() => import("./pricing-component"), {
  ssr: false,
});

/**
 * Plans first. The page used to open with a full-screen hero whose only
 * button was "See All Plans", scrolling to plans that then faded in: a
 * visitor who came to compare prices met a slogan and a scroll instruction.
 * Now a two-line heading sits directly over the cards, then the questions
 * people ask before paying, then the enterprise route.
 */
export default function Page() {
  return (
    <div className="w-full overflow-x-hidden bg-surface-card">
      <PricingHero />
      <section className="pb-20 sm:pb-24">
        <PricingComponent />
      </section>
      <PricingFaq />
      <PricingCTA />
    </div>
  );
}
