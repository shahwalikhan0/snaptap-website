"use client";

import { motion } from "framer-motion";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";

import { Badge } from "@/app/app/components/ui";
import { ProductTile } from "@/app/app/components/products/ProductTile";
import type { Product } from "../types";
import { isModelReady } from "../utils";
import { ProductActions } from "./ProductActions";

interface ProductCardProps {
  product: Product;
  onToggleActive: (product: Product) => void;
  busy?: boolean;
}

/** Classes for the inventory grid, shared with its loading skeleton. */
export const INVENTORY_GRID =
  "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4";

/**
 * A product in the brand's own inventory: the shared tile with everything
 * the brand manages — live state, when it was added, whether its 3D model is
 * ready — and a "⋯" menu of quick actions.
 */
export function ProductCard({ product, onToggleActive, busy }: ProductCardProps) {
  const ready = isModelReady(product.model_url);
  const t = useTranslations("inventory");
  const fmt = useFormat();

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="h-full">
      <ProductTile
        href={`/app/inventory/${product.id}`}
        name={product.name}
        imageUrl={product.image_url}
        price={product.price}
        currency={product.currency}
        badge={
          <Badge tone={product.is_active ? "success" : "neutral"}>
            {product.is_active ? t("status.live") : t("status.inactive")}
          </Badge>
        }
        action={
          <ProductActions
            product={product}
            onToggleActive={onToggleActive}
            busy={busy}
            // On a mouse, it appears with hover or focus so a grid of tiles
            // isn't a grid of dots; on touch, where there is no hover, it
            // always shows.
            className="bg-surface-card/90 shadow-sm backdrop-blur-sm [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/tile:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100 [@media(hover:hover)]:[&.ant-dropdown-open]:opacity-100"
          />
        }
        meta={
          <>
            <p className="truncate text-content-muted">
              {product.category}
              {product.created_at && <> · {fmt.date(product.created_at)}</>}
            </p>
            {!ready && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-warning-text">
                <Icon icon="solar:refresh-circle-linear" width={14} className="shrink-0" />
                <span className="truncate">{t("model.processing3d")}</span>
              </p>
            )}
          </>
        }
      />
    </motion.div>
  );
}
