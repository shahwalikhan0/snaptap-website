import { ButtonLink } from "../ui";
import { pageContainer } from "./SectionHeading";

/** The ask, once more, at the point where a convinced reader runs out of page. */
export function ClosingCtaSection() {
  return (
    <section className="bg-surface-card pb-20 sm:pb-28">
      <div className={pageContainer}>
        <div className="relative overflow-hidden rounded-card bg-brand px-8 py-14 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -right-24 size-96 rounded-full bg-content-on-brand/10 blur-3xl"
          />
          <h2 className="relative text-3xl font-semibold tracking-tight text-content-on-brand sm:text-4xl">
            Put your first product in AR today.
          </h2>
          <p className="relative mt-3 text-lg text-content-on-brand/80">
            7 days free. No card required.
          </p>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/app/sign-up" className="bg-content-on-brand text-brand-text hover:bg-content-on-brand/90">
              Start free trial
            </ButtonLink>
            <ButtonLink
              href="/app/pricing"
              variant="ghost"
              className="text-content-on-brand hover:bg-content-on-brand/10"
            >
              See pricing
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
