import { ProductTileSkeleton } from "@/app/app/components/products/ProductTile";
import { SHOWCASE_GRID } from "./grid";

/** Tile-shaped placeholders, so the grid doesn't jump when data lands. */
export function ShowcaseGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={SHOWCASE_GRID} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <ProductTileSkeleton key={i} />
      ))}
    </div>
  );
}
