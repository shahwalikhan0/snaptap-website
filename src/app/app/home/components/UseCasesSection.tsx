"use client";

import { BusinessVisual, MenuVisual, RoomVisual } from "@/app/app/components/visuals/CardScenes";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

const CASES = [
  {
    title: "Online stores",
    text: "Add a “View in AR” link to your product pages, so shoppers check size and fit before they order.",
    Visual: BusinessVisual,
    alt: "A product page with a View in AR button, and the model stepping out of the page",
  },
  {
    title: "Restaurants and cafés",
    text: "Put a QR code on the menu. Guests see the dish on their table, at real size, before they order it.",
    Visual: MenuVisual,
    alt: "A printed menu with a QR code, and the dish it links to rendered above the table",
  },
  {
    title: "Furniture and showrooms",
    text: "Let customers place the piece in their own room, so they know it fits the space and suits the style.",
    Visual: RoomVisual,
    alt: "An armchair placed at true scale on a living-room rug, its height measured against the room",
  },
];

/**
 * Who it's for. Each card is a picture and one sentence. They used to carry
 * four bullets each, two of them "(coming soon)": a page selling what
 * exists shouldn't lead with what doesn't yet.
 */
export function UseCasesSection() {
  return (
    <section className="bg-surface-card py-20 sm:py-28">
      <div className={pageContainer}>
        <SectionHeading eyebrow="Who it's for" title="Wherever size and look decide the sale" />

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {CASES.map((c) => (
            <article key={c.title} className="group overflow-hidden rounded-card border border-surface-line bg-surface-card">
              <div className="relative aspect-[2/1] overflow-hidden border-b border-surface-line">
                <c.Visual
                  title={c.alt}
                  className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-content">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-content-muted">{c.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
