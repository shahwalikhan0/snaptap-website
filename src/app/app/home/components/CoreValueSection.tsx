"use client";

import { Icon } from "@iconify/react";
import { RoomVisual } from "@/app/app/components/visuals/CardScenes";

export function CoreValueSection() {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 bg-white">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-8 sm:gap-12">
        <div className="w-full md:w-1/2 order-2 md:order-1">
          <div className="relative rounded-brand overflow-hidden shadow-popover border border-surface-line">
            <RoomVisual
              title="An armchair placed at true scale on a living-room rug, its height measured against the room"
              className="block w-full h-auto aspect-[4/3]"
            />
            {/* The caption used to sit on a full-bleed black 40% gradient,
                which existed only to make white text readable over a dark
                photo. Over a light illustration that gradient just greys the
                whole panel, so the caption carries its own surface instead. */}
            <div className="absolute bottom-5 left-5 right-5">
              <p className="inline-block rounded-full bg-surface-card/95 px-4 py-2 text-sm sm:text-base font-semibold text-slate-900 shadow-card backdrop-blur-sm">
                Visualize scale &amp; style instantly
              </p>
            </div>
          </div>
        </div>
        <div className="w-full md:w-1/2 order-1 md:order-2">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-4 sm:mb-6">
            Remove Guesswork from Buying
          </h2>
          <div className="space-y-4">
            {[
              "Customers see true size and scale in real space",
              "Reduces product returns and uncertainty",
              "Improves conversion rates and customer trust",
              "Works for both online and physical stores",
              "No special hardware required (smartphone-based)",
              "One platform → multiple business use cases",
            ].map((point, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="mt-1 w-6 h-6 rounded-brand bg-snaptap-blue-dark/10 flex items-center justify-center shrink-0">
                  <Icon
                    icon="mdi:check"
                    className="text-snaptap-blue-dark"
                    width={16}
                  />
                </div>
                <span className="text-base sm:text-lg text-slate-700">
                  {point}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
