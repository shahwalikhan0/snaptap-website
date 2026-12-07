import { Icon } from "@iconify/react";
import type { ReactNode } from "react";

import { cn } from "@/app/utils/cn";
import { SectionHeading, pageContainer } from "../../components/marketing/SectionHeading";

export interface FeaturePoint {
  icon: string;
  title: string;
  text: ReactNode;
}

/**
 * One part of the product: heading and three points on one side, a picture
 * on the other. `reverse` swaps the sides from `lg` up so consecutive
 * sections zig-zag; below `lg` the picture always comes after the text.
 */
export function FeatureSplit({
  id,
  eyebrow,
  title,
  intro,
  points,
  visual,
  reverse = false,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro: ReactNode;
  points: FeaturePoint[];
  visual: ReactNode;
  reverse?: boolean;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 py-20 sm:py-24", className)}>
      <div className={`${pageContainer} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
        <div className={cn(reverse && "lg:order-2")}>
          <SectionHeading align="left" eyebrow={eyebrow} title={title}>
            {intro}
          </SectionHeading>
          <ul className="mt-8 space-y-6">
            {points.map((p) => (
              <li key={p.title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-brand-subtle text-brand-text">
                  <Icon icon={p.icon} width={20} />
                </span>
                <div>
                  <h3 className="font-medium text-content">{p.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-content-muted">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className={cn(reverse && "lg:order-1")}>{visual}</div>
      </div>
    </section>
  );
}
