"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Icon } from "@iconify/react";
import { Button, EmptyState, Spinner } from "@/app/app/components/ui";
import { absoluteUrl } from "@/app/utils/site";
import { cn } from "@/app/utils/cn";
import { useShowcaseProducts } from "../hooks/useShowcaseProducts";
import { ShowcaseHeader } from "../components/ShowcaseHeader";
import { ShowcaseHero } from "../components/ShowcaseHero";
import { CategoryChips } from "../components/CategoryChips";
import { ShowcaseProductCard } from "../components/ShowcaseProductCard";
import { ShowcaseGridSkeleton } from "../components/ShowcaseGridSkeleton";
import { ShowcaseStatus } from "../components/ShowcaseStatus";
import { ShowcaseFooter } from "../components/ShowcaseFooter";
import { ShareShowcaseModal } from "../components/ShareShowcaseModal";
import { ProductQRModal } from "../components/ProductQRModal";
import { SHOWCASE_GRID } from "../components/grid";
import type { ShowcaseProduct } from "../types";

const SEARCH_DEBOUNCE_MS = 350;

export default function ShowcasePage() {
  const params = useParams<{ brandId: string }>();
  const brandId = params?.brandId;

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [qrProduct, setQrProduct] = useState<ShowcaseProduct | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  // The server's search matches name *or* category, so a chip is sent as the
  // query and the server does the filtering across every page. Typed text
  // wins when both are set; the exact-category match below then narrows it.
  const query = debouncedSearch || category || "";
  const showcase = useShowcaseProducts(brandId, query);

  // Chips come from what has loaded, and only ever grow. Filtering by a
  // category returns only that category, so deriving the row from the
  // current products would collapse it to one chip the moment you tap one.
  const [categories, setCategories] = useState<string[]>([]);
  useEffect(() => {
    setCategories((prev) => {
      const next = new Set(prev);
      for (const p of showcase.products) if (p.category) next.add(p.category);
      return next.size === prev.length ? prev : [...next].sort((a, b) => a.localeCompare(b));
    });
  }, [showcase.products]);

  // The catalogue size for the hero, captured only from an unfiltered load.
  const [catalogueSize, setCatalogueSize] = useState<number | null>(null);
  useEffect(() => {
    if (query === "" && !showcase.loading && !showcase.error) setCatalogueSize(showcase.total);
  }, [query, showcase.loading, showcase.error, showcase.total]);

  // Server search is a substring match ("Chair" also finds "Armchair" and a
  // product *named* "Chair cover"), so the chip filter is made exact here.
  const visible = useMemo(
    () =>
      category ? showcase.products.filter((p) => p.category === category) : showcase.products,
    [showcase.products, category],
  );

  // Infinite scroll. Re-observing whenever the list changes means a sentinel
  // that is *still* on screen after a page lands fires again, which is what
  // keeps loading when an exact-category filter hides most of a page.
  const sentinel = useRef<HTMLDivElement>(null);
  const { loadMore, hasMore, loadingMore } = showcase;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && loadMore(),
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, hasMore, loadingMore, visible.length]);

  const firstLoad = showcase.loading && showcase.products.length === 0;
  const shareUrl = absoluteUrl(`/app/showcase/${brandId ?? ""}`);
  const filtering = Boolean(debouncedSearch || category);

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory(null);
  };

  if (showcase.error && showcase.products.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-surface-page">
        <ShowcaseStatus kind={showcase.error} onRetry={showcase.retry} />
        <ShowcaseFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-page">
      <ShowcaseHeader
        brandName={showcase.brandName}
        loading={firstLoad && !showcase.brandName}
        search={search}
        onSearchChange={setSearch}
        onShare={() => setShareOpen(true)}
      />

      <ShowcaseHero
        brandName={showcase.brandName}
        productCount={catalogueSize}
        loading={firstLoad && !showcase.brandName}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        {categories.length > 1 && (
          <div className="mb-8">
            <CategoryChips categories={categories} active={category} onChange={setCategory} />
          </div>
        )}

        {filtering && !firstLoad && (
          <div className="mb-6 flex items-center justify-between gap-3">
            <p className="text-sm text-content-muted" aria-live="polite">
              {showcase.loading ? (
                "Searching…"
              ) : (
                <>
                  <span className="font-semibold text-content">{visible.length}</span>
                  {showcase.hasMore ? "+" : ""} {visible.length === 1 ? "result" : "results"}
                  {debouncedSearch && (
                    <>
                      {" "}for <span className="font-semibold text-content">“{debouncedSearch}”</span>
                    </>
                  )}
                  {category && (
                    <>
                      {" "}in <span className="font-semibold text-content">{category}</span>
                    </>
                  )}
                </>
              )}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 text-sm font-semibold text-content underline underline-offset-4 hover:text-content-muted"
            >
              Clear all
            </button>
          </div>
        )}

        {firstLoad ? (
          <ShowcaseGridSkeleton />
        ) : visible.length === 0 && !showcase.hasMore && !showcase.loading ? (
          <EmptyState
            variant="bare"
            icon={filtering ? "solar:magnifer-linear" : "solar:box-minimalistic-linear"}
            title={filtering ? "No matching products" : "Nothing here yet"}
            description={
              filtering
                ? "Try a different word, or browse everything this brand has."
                : `${showcase.brandName || "This brand"} hasn't published any products yet. Check back soon.`
            }
            action={
              filtering ? (
                <Button variant="secondary" size="md" onClick={clearFilters}>
                  Show all products
                </Button>
              ) : undefined
            }
          />
        ) : (
          // Dim, don't blank, while a new query loads: the old results hold
          // the layout and the visitor keeps their place.
          <div
            className={cn(
              SHOWCASE_GRID,
              "transition-opacity duration-150",
              showcase.loading && "opacity-50",
            )}
          >
            {visible.map((product) => (
              <ShowcaseProductCard key={product.id} product={product} onShowQR={setQrProduct} />
            ))}
          </div>
        )}

        <div ref={sentinel} className="mt-10 flex h-10 items-center justify-center">
          {showcase.loadingMore && (
            <span className="flex items-center gap-2 text-sm text-content-subtle">
              <Spinner size="sm" label={null} />
              Loading more…
            </span>
          )}
          {!showcase.hasMore && !firstLoad && visible.length > 0 && !filtering && (
            <span className="flex items-center gap-2 text-sm text-content-subtle">
              <Icon icon="solar:check-circle-linear" width={16} />
              You&apos;ve seen everything
            </span>
          )}
        </div>
      </main>

      <ShowcaseFooter />

      <ShareShowcaseModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={shareUrl}
        brandName={showcase.brandName}
      />
      <ProductQRModal product={qrProduct} onClose={() => setQrProduct(null)} />
    </div>
  );
}
