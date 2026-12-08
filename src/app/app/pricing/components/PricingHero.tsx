import { pageContainer } from "@/app/app/components/marketing/SectionHeading";

/**
 * The pricing page's heading: what it is and the trial, in two lines, so the
 * plans start in the first screen. The old hero ("Plans That Grow With You",
 * a badge and a "See All Plans" button) took the whole first screen to say
 * nothing a price card doesn't.
 */
export function PricingHero() {
  return (
    <section className="pb-10 pt-28 sm:pb-12 sm:pt-36">
      <div className={`${pageContainer} text-center`}>
        <p className="mb-3 text-sm font-semibold text-brand-text">Pricing</p>
        <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight text-content sm:text-5xl">
          Pay for the products you keep in AR.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-content-muted">
          Every plan includes views each month and starts with a 7-day free
          trial. No card required to start.
        </p>
      </div>
    </section>
  );
}
