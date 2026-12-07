"use client";

import { ScanVisual, TapVisual, ExperienceVisual } from "@/app/app/components/visuals/SliderScenes";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

const STEPS = [
  {
    word: "Snap",
    title: "Scan the product",
    text: "Walk around it with the SnapTap iPhone app. Its LiDAR scan becomes a true-to-scale 3D model, processed for you.",
    Visual: ScanVisual,
    alt: "A phone capturing a lounge chair, the recovered 3D mesh building up on its screen",
  },
  {
    word: "Tap",
    title: "Share it anywhere",
    text: "Every product gets a QR code and a link. Print the code on tags, menus and packaging, or put the link on your site.",
    Visual: TapVisual,
    alt: "A QR code on a product tag, and a phone showing the chair placed in the room it is pointed at",
  },
  {
    word: "Experience",
    title: "Customers see it in place",
    text: "One scan or tap opens it in AR at real size, on iPhone or Android. They walk around it before they buy.",
    Visual: ExperienceVisual,
    alt: "The chair standing at true scale in a living room, with its footprint and height measured",
  },
];

/**
 * Snap · Tap · Experience, as three columns you read at your own pace.
 *
 * The same three steps were a scroll-pinned slider that held the screen for
 * 3.6 viewport heights, swapping text as you scrolled, with a separate
 * four-step "How SnapTap Works" above it. NN/g's scrolljacking research found
 * pinned, scroll-driven reading the worst case for usability, and two
 * "how it works" sections told the story twice.
 */
export function StepsSection() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-surface-inset py-20 sm:py-28">
      <div className={pageContainer}>
        <SectionHeading eyebrow="How it works" title="From product to AR in three steps">
          Snap it, share it, and let customers place it in their own room.
        </SectionHeading>

        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.word} className="flex flex-col overflow-hidden rounded-card border border-surface-line bg-surface-card">
              <div className="relative aspect-[4/3]">
                <s.Visual title={s.alt} className="absolute inset-0 h-full w-full" />
              </div>
              <div className="p-6">
                <p className="text-sm font-semibold text-brand-text">
                  {i + 1}. {s.word}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-content">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-content-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
