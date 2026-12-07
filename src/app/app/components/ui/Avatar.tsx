"use client";

import { useState } from "react";
import { Icon } from "@iconify/react";
import { cn } from "@/app/utils/cn";

interface AvatarProps {
  src?: string | null;
  /** Used for the fallback initials and as the image's alt text. */
  name?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** `square` for a brand/product thumbnail, `circle` for a person. */
  shape?: "circle" | "square";
  className?: string;
}

const SIZE: Record<NonNullable<AvatarProps["size"]>, string> = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-base",
  xl: "size-20 text-xl",
};

/** First letters of the first two words — "Acme Supply Co" → "AS". */
const initialsOf = (name?: string | null) =>
  (name ?? "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/**
 * An image with a deterministic fallback.
 *
 * The fallback matters more than the image here: brand logos are optional on
 * SnapTap and a broken `<img>` renders as the browser's grey placeholder
 * glyph, which looks like an error rather than an absence. `onError` demotes
 * to initials, so a dead URL degrades the same way a missing one does.
 */
export function Avatar({
  src,
  name,
  size = "md",
  shape = "circle",
  className,
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const initials = initialsOf(name);
  const showImage = !!src && !failed;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden border border-surface-line bg-surface-inset font-bold text-content-muted select-none",
        shape === "circle" ? "rounded-full" : "rounded-brand",
        SIZE[size],
        className,
      )}
    >
      {showImage ? (
        // Not next/image: these are user-uploaded URLs on arbitrary hosts,
        // which would each need a remotePatterns entry to pass the loader.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name ?? ""}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : initials ? (
        initials
      ) : (
        <Icon icon="solar:user-bold" className="size-1/2 text-content-subtle" />
      )}
    </span>
  );
}
