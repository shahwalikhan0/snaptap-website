"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";
import { cn } from "@/app/utils/cn";
import { ProductTile } from "@/app/app/components/products/ProductTile";
import { isModelReady, type ShowcaseProduct } from "../types";

interface ShowcaseProductCardProps {
  product: ShowcaseProduct;
  onShowQR: (product: ShowcaseProduct) => void;
}

/**
 * A product on the public showcase: the same tile as the brand's inventory,
 * with only what a shopper needs — whether it opens in AR, the name, the
 * price, two lines of description and the rating. The brand's own
 * bookkeeping (live state, date added) stays in the admin. The category is
 * left off: the section heading or the selected chip already says it.
 *
 * The description is there because this page is read as a menu: a dish's
 * ingredients or a chair's material is what a shopper decides on, and it was
 * returned by the API but never shown. Two lines, clamped, so a long one
 * can't make one tile tower over its row (Baymard: keep list-item text
 * tightly controlled).
 *
 * The whole tile is the link to the AR viewer. The QR button only shows from
 * `md` up: it exists so someone browsing on a laptop can hand the product to
 * their phone, and on the phone itself it would be a QR code pointing at the
 * screen it's on.
 */
export function ShowcaseProductCard({
  product,
  onShowQR,
}: ShowcaseProductCardProps) {
  const t = useTranslations("showcase.card");
  const fmt = useFormat();
  const ready = isModelReady(product);
  const rated = (product.rating_count ?? 0) > 0 && product.rating !== null;
  const description = product.description?.trim();

  return (
    <ProductTile
      name={product.name}
      imageUrl={product.image_url}
      price={product.price}
      currency={product.currency}
      href={ready ? product.model_url : undefined}
      external
      ariaLabel={
        ready
          ? t("viewAria", { name: product.name })
          : t("preparingAria", { name: product.name })
      }
      badge={
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full bg-surface-card/95 px-2.5 py-1 text-xs font-semibold shadow-card backdrop-blur-sm",
            ready ? "text-content" : "text-content-muted",
          )}
        >
          {ready ? (
            <>
              <Icon icon="solar:box-bold" width={13} className="text-brand-text" />
              {t("viewInAR")}
            </>
          ) : (
            <>
              <span className="size-1.5 animate-pulse rounded-full bg-warning motion-reduce:animate-none" />
              {t("preparing")}
            </>
          )}
        </span>
      }
      // The rating shares the category's line, not the name's: at five
      // columns a rating beside the name cut most names to a few letters.
      meta={
        (description || rated) && (
          <>
            {description && (
              <p className="line-clamp-2 leading-snug text-content-muted">{description}</p>
            )}
            {rated && (
              <p className="mt-1.5 flex items-center gap-1 text-content">
                <Icon icon="solar:star-bold" width={13} />
                {fmt.number(product.rating, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                <span className="text-content-muted">({fmt.number(product.rating_count)})</span>
              </p>
            )}
          </>
        )
      }
      action={
        ready &&
        product.qr_code_url && (
          <button
            type="button"
            onClick={() => onShowQR(product)}
            aria-label={t("qrAria", { name: product.name })}
            title={t("openOnPhone")}
            className="hidden size-8 items-center justify-center rounded-full bg-surface-card/95 text-content shadow-card backdrop-blur-sm transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 md:flex"
          >
            <Icon icon="solar:qr-code-linear" width={17} />
          </button>
        )
      }
    />
  );
}
