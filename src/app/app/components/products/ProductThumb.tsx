"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";

import { cn } from "@/app/utils/cn";

/**
 * A product's picture at list size, in an inset well with `object-contain`
 * (product shots are cut-outs — cropping would cut the product). Falls back
 * to a placeholder glyph when there's no image or it fails to load.
 */
export function ProductThumb({
  src,
  size = "md",
  className,
}: {
  src: string | null | undefined;
  size?: "sm" | "md";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-control border border-surface-line bg-surface-inset",
        size === "sm" ? "size-9" : "size-12",
        className,
      )}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- CDN URLs, no loader configured
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-contain p-1"
        />
      ) : (
        <Icon
          icon="solar:gallery-linear"
          width={size === "sm" ? 16 : 20}
          className="text-content-disabled"
        />
      )}
    </div>
  );
}
