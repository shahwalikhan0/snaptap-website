import Link from "next/link";
import { Icon } from "@iconify/react";
import type { ReactNode } from "react";

import { ShowcaseVisual } from "../../components/visuals/CardScenes";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

const WAYS: { icon: string; title: string; text: ReactNode }[] = [
  {
    icon: "solar:qr-code-linear",
    title: "A QR code for every product",
    text: "Made for you when the model is uploaded. Print it on a menu, a price tag, packaging or a flyer.",
  },
  {
    icon: "solar:link-round-linear",
    title: "A link to send anywhere",
    text: "Paste it into WhatsApp, Instagram or an email. It opens the same viewer as the code.",
  },
  {
    icon: "solar:code-square-linear",
    title: "Embed it on your site",
    text: (
      <>
        Put the viewer on your own product pages with an iframe. The{" "}
        <Link href="/app/docs" className="font-medium text-brand-text underline-offset-4 hover:underline">
          docs
        </Link>{" "}
        show how.
      </>
    ),
  },
];

/**
 * The showcase (`/app/showcase/[brandId]`) gets the big card because nothing
 * else on the site mentions it, and it's the answer for anyone with more than
 * a handful of products: one code on a table opens the whole menu.
 */
export function ShareSection() {
  return (
    <section id="share" className="scroll-mt-24 py-20 sm:py-24">
      <div className={pageContainer}>
        <SectionHeading eyebrow="Share" title="Put it wherever your customers are.">
          Print it, send it or build it into your site. Every route opens the
          same model, in AR, with nothing to install.
        </SectionHeading>

        <div className="mt-14 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <article className="flex flex-col overflow-hidden rounded-card border border-surface-line bg-surface-card">
            <div className="relative aspect-[2/1] border-b border-surface-line">
              <ShowcaseVisual
                title="A catalog of products in a browser, and one of them placed in a room on a phone"
                className="absolute inset-0 h-full w-full"
              />
            </div>
            <div className="p-6 sm:p-8">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-content">
                <Icon icon="solar:shop-2-linear" width={20} className="text-brand-text" />
                Your showcase page
              </h3>
              <p className="mt-2 leading-relaxed text-content-muted">
                A public page with every live product, filterable by category, with
                its own QR code and link. One code on a restaurant table opens
                the whole menu; one link in your bio opens the whole catalog.
              </p>
            </div>
          </article>

          <ul className="grid gap-4">
            {WAYS.map((w) => (
              <li key={w.title} className="flex gap-4 rounded-card border border-surface-line bg-surface-card p-5 sm:p-6">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-brand-subtle text-brand-text">
                  <Icon icon={w.icon} width={20} />
                </span>
                <div>
                  <h3 className="font-medium text-content">{w.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-content-muted">{w.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
