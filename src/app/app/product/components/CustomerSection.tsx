"use client";

import dynamic from "next/dynamic";
import { Icon } from "@iconify/react";

import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

const ModelViewer = dynamic(() => import("../../components/ModelViewerWrapper"), { ssr: false });

/**
 * What each device does with the same link — straight from the viewer
 * template (`snaptap-server/utils/templateUtils.js`, `ar-modes="scene-viewer
 * webxr quick-look"`). A computer gets the 3D model and a note that AR needs
 * a phone; the page says so rather than implying AR everywhere.
 */
const PLATFORMS = [
  {
    icon: "solar:smartphone-linear",
    name: "iPhone",
    text: "Opens in AR Quick Look, which is built into iOS.",
  },
  {
    icon: "solar:smartphone-2-linear",
    name: "Android",
    text: "Opens in Google's Scene Viewer on phones with Google Play Services for AR.",
  },
  {
    icon: "solar:monitor-linear",
    name: "Computer",
    text: "Shows the 3D model to turn and zoom. Placing it in a room needs a phone.",
  },
];

export function CustomerSection() {
  return (
    <section id="customers" className="scroll-mt-24 border-t border-surface-line bg-surface-inset/50 py-20 sm:py-24">
      <div className={`${pageContainer} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <SectionHeading align="left" eyebrow="Your customers" title="No app. No account. Just the camera.">
            They scan the code, the model loads in the browser, and one tap
            puts it in the room at its real size. They can walk around it and
            move it before they decide.
          </SectionHeading>
          <ul className="mt-8 divide-y divide-surface-line border-y border-surface-line">
            {PLATFORMS.map((p) => (
              <li key={p.name} className="flex gap-4 py-4">
                <Icon icon={p.icon} width={22} className="mt-0.5 shrink-0 text-brand-text" />
                <p className="text-sm leading-relaxed text-content-muted">
                  <span className="font-medium text-content">{p.name}. </span>
                  {p.text}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <figure>
          <div className="aspect-[4/3] overflow-hidden rounded-card border border-surface-line bg-surface-card">
            <ModelViewer />
          </div>
          <figcaption className="mt-3 flex items-center justify-center gap-1.5 text-sm text-content-subtle">
            <Icon icon="solar:rotate-ccw-linear" width={16} className="shrink-0" />
            <span className="pointer-coarse:hidden">The same viewer your customers get. Drag to turn it.</span>
            <span className="hidden pointer-coarse:inline">Tap the AR button to place it in your room.</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
