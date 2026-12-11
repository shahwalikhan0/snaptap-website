"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";

import { Skeleton, tileClasses } from "@/app/app/components/ui";
import { cn } from "@/app/utils/cn";
import { useMoney } from "@/app/hooks/useMoney";

interface ProductTileProps {
  name: string;
  imageUrl: string | null | undefined;
  /** Omitted or `null`: no price line (a product without one set). */
  price?: number | string | null;
  /** The currency `price` is in: the brand's product currency. Default USD. */
  currency?: string;
  /** Pinned top-left over the image: a status. */
  badge?: ReactNode;
  /**
   * Pinned top-right over the image: one small button. Rendered as a sibling
   * of the link, not inside it — a button can't nest in an `<a>`.
   */
  action?: ReactNode;
  /** After the name, on its line: a chevron, a rating. */
  nameTrailing?: ReactNode;
  /** Muted lines under the price. Keep it short; the tile is a summary. */
  meta?: ReactNode;
  /** Where the whole tile goes. Without it the tile is inert. */
  href?: string;
  /** Open `href` in a new tab, as a plain `<a>`. */
  external?: boolean;
  ariaLabel?: string;
}

/**
 * A product as a tile, used wherever products are listed: the admin
 * inventory and the public showcase. Same family as the plan cards — a
 * hairline-bordered tile, the name in semibold, the price large — with the
 * picture on top.
 *
 * The image sits in an inset well with `object-contain`, not edge to edge
 * with `cover`: these are mostly cut-out product shots, and cropping them to
 * fill would cut the product.
 *
 * The whole tile is one link, so a visitor on a phone taps the product rather
 * than a small button inside it.
 */
export function ProductTile({
  name,
  imageUrl,
  price,
  currency,
  badge,
  action,
  nameTrailing,
  meta,
  href,
  external = false,
  ariaLabel,
}: ProductTileProps) {
  const money = useMoney();
  const [imgFailed, setImgFailed] = useState(false);
  const hasImage = !!imageUrl && !imgFailed;
  const hasPrice = price !== undefined && price !== null && price !== "";

  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden rounded-control bg-surface-inset">
        {hasImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- CDN URLs, no loader configured
          <img
            src={imageUrl ?? undefined}
            alt=""
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={cn(
              "size-full object-contain p-4 transition-transform duration-300",
              href && "group-hover:scale-[1.03]",
            )}
          />
        ) : (
          // A dead or missing image would otherwise render the browser's
          // broken glyph with the alt text spilling out of the box.
          <div className="flex size-full items-center justify-center text-content-disabled">
            <Icon icon="solar:gallery-linear" width={32} />
          </div>
        )}
        {badge && <div className="absolute start-2 top-2">{badge}</div>}
      </div>

      <div className="mt-3 flex min-w-0 flex-1 flex-col px-1 pb-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-semibold text-content">{name}</h3>
          {nameTrailing}
        </div>
        {hasPrice && (
          <p className="mt-1 text-lg font-bold text-content">{money.price(price, currency)}</p>
        )}
        {meta && <div className="mt-1 min-w-0 text-sm">{meta}</div>}
      </div>
    </>
  );

  const shell = cn(tileClasses({ interactive: !!href }), "group h-full p-3");

  return (
    // `group/tile` lets an `action` reveal itself on hover; the link's own
    // `group` can't reach it, as the action is the link's sibling.
    <div className="group/tile relative h-full">
      {!href ? (
        <div aria-label={ariaLabel} className={shell}>
          {body}
        </div>
      ) : external ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          className={shell}
        >
          {body}
        </a>
      ) : (
        <Link href={href} aria-label={ariaLabel} className={shell}>
          {body}
        </Link>
      )}
      {/* p-3 of the tile plus 2 inside the image well. */}
      {action && <div className="absolute end-5 top-5">{action}</div>}
    </div>
  );
}

/** The tile's loading shape, so a grid doesn't jump when data lands. */
export function ProductTileSkeleton({ withPrice = true }: { withPrice?: boolean }) {
  return (
    <div className="rounded-brand border border-surface-line p-3">
      <Skeleton className="aspect-[4/3] w-full rounded-control" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      {withPrice && <Skeleton className="mt-2 h-5 w-1/3" />}
      <Skeleton className="mt-2 h-3.5 w-1/2" />
    </div>
  );
}
