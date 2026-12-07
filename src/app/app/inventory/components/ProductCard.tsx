"use client";

import { motion } from "framer-motion";
import { Icon } from "@iconify/react";

import { Badge } from "@/app/app/components/ui";
import { ProductTile } from "@/app/app/components/products/ProductTile";
import type { Product } from "../types";

interface ProductCardProps {
  product: Product;
}

/** Classes for the inventory grid, shared with its loading skeleton. */
export const INVENTORY_GRID =
  "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4";

/**
 * A product in the brand's own inventory: the shared tile with everything
 * the brand manages — live state, when it was added, the description.
 */
export function ProductCard({ product }: ProductCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full"
    >
      <ProductTile
        href={`/app/inventory/${product?.id}`}
        name={product?.name}
        imageUrl={product?.image_url}
        price={product?.price}
        badge={
          <Badge tone={product?.is_active ? "success" : "neutral"}>
            {product?.is_active ? "Live" : "Inactive"}
          </Badge>
        }
        nameTrailing={
          <Icon
            icon="solar:alt-arrow-right-linear"
            width={18}
            className="mt-0.5 shrink-0 text-content-disabled transition-all group-hover:translate-x-0.5 group-hover:text-brand-text"
          />
        }
        meta={
          <>
            <p className="truncate text-content-muted">
              {product?.category}
              {product?.created_at && (
                <> · Added {new Date(product.created_at).toLocaleDateString()}</>
              )}
            </p>
            {product?.description && (
              <p className="truncate text-content-subtle">{product.description}</p>
            )}
          </>
        }
      />
    </motion.div>
  );
}
