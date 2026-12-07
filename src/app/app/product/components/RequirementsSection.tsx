import { Icon } from "@iconify/react";

import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

/**
 * The spec sheet. Capture needs Apple Object Capture (LiDAR + A14 or later,
 * so iPhone 12 Pro onwards) and the app targets iOS 18 — see
 * `snaptap-ios/CLAUDE.md`. Update this list if either changes.
 */
const COLUMNS = [
  {
    icon: "solar:user-rounded-linear",
    title: "You",
    items: [
      "An iPhone with a LiDAR scanner: iPhone 12 Pro or any later Pro model",
      "iOS 18 or later",
      "The Go SnapTap app and a SnapTap account",
    ],
  },
  {
    icon: "solar:users-group-rounded-linear",
    title: "Your customers",
    items: [
      "A phone camera to scan the code (or just the link)",
      "An iPhone, or an Android phone with Google Play Services for AR, to see it in their room",
      "Any web browser to see it in 3D",
    ],
  },
];

export function RequirementsSection() {
  return (
    <section className="border-t border-surface-line py-20 sm:py-24">
      <div className={`${pageContainer} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
        <SectionHeading align="left" eyebrow="What you need" title="One iPhone to start.">
          Scanning needs a recent Pro iPhone. Everything after that runs in a
          browser, yours and your customers&apos;.
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          {COLUMNS.map((c) => (
            <div key={c.title} className="rounded-card border border-surface-line bg-surface-card p-6">
              <h3 className="flex items-center gap-2 font-semibold text-content">
                <Icon icon={c.icon} width={20} className="text-brand-text" />
                {c.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {c.items.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-content-muted">
                    <Icon icon="solar:check-circle-linear" width={18} className="mt-px shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
