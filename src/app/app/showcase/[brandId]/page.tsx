"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";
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

/**
 * Scrolling loads more on its own up to this many products; past it, a
 * "Show more" button takes over. Endless loading kept the footer (the brand
 * link, "Powered by") out of reach and gave no sense of how far the list
 * goes; NN/g and Baymard both recommend this hybrid for product lists.
 */
const AUTO_LOAD_LIMIT = 48;

/** Products with no category, as a section. Shown as `showcase.other`. */
const OTHER = "Other";

interface Section {
  key: string;
  title: string;
  products: ShowcaseProduct[];
}

/**
 * Consecutive runs of one category. The server orders by category, so each
 * category is one run even when it spans two pages.
 */
const toSections = (products: ShowcaseProduct[]): Section[] => {
  const sections: Section[] = [];
  for (const p of products) {
    const title = p.category?.trim() || OTHER;
    const last = sections[sections.length - 1];
    if (last && last.title === title) last.products.push(p);
    else sections.push({ key: `${title}-${sections.length}`, title, products: [p] });
  }
  return sections;
};

export default function ShowcasePage() {
  const params = useParams<{ brandId: string }>();
  const brandId = params?.brandId;
  const t = useTranslations("showcase");
  const fmt = useFormat();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [qrProduct, setQrProduct] = useState<ShowcaseProduct | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search]);

  // A chip is an exact filter on the server, so it pages correctly; typed
  // text narrows within it.
  const query = useMemo(() => ({ search: debouncedSearch, category }), [debouncedSearch, category]);
  const showcase = useShowcaseProducts(brandId, query);
  const { products, categories, uncategorized } = showcase;

  // The catalogue size for the hero and the "All" chip: the category counts
  // cover the whole showcase whatever the filter.
  const catalogueSize = useMemo(() => {
    if (categories.length === 0 && uncategorized === 0) {
      return !debouncedSearch && !category && !showcase.loading ? showcase.total : null;
    }
    return categories.reduce((n, c) => n + c.count, uncategorized);
  }, [categories, uncategorized, debouncedSearch, category, showcase.loading, showcase.total]);

  // Like a printed menu: one heading per category, but only when there is
  // more than one and no chip has already narrowed it to one.
  const sectionCount = categories.length + (uncategorized > 0 ? 1 : 0);
  const grouped = !category && sectionCount > 1;
  const sections = useMemo(() => (grouped ? toSections(products) : []), [grouped, products]);
  const countFor = (title: string) =>
    title === OTHER ? uncategorized : categories.find((c) => c.name === title)?.count;

  // Infinite scroll, up to AUTO_LOAD_LIMIT. Re-observing whenever the list
  // changes means a sentinel that is *still* on screen after a page lands
  // fires again, so a tall screen fills itself.
  const sentinel = useRef<HTMLDivElement>(null);
  const { loadMore, hasMore, loadingMore } = showcase;
  const autoLoad = hasMore && products.length < AUTO_LOAD_LIMIT;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !autoLoad) return;
    const io = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && loadMore(),
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, autoLoad, loadingMore, products.length]);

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
        brand={showcase.brand}
        loading={firstLoad && !showcase.brand}
        search={search}
        onSearchChange={setSearch}
        onShare={() => setShareOpen(true)}
      />

      <ShowcaseHero
        brand={showcase.brand}
        productCount={catalogueSize}
        loading={firstLoad && !showcase.brand}
      />

      {categories.length > 1 && (
        <CategoryChips
          categories={categories}
          total={catalogueSize}
          active={category}
          onChange={setCategory}
        />
      )}

      {/* scroll-mt clears the sticky header (h-16) and the category row. */}
      <main
        id="showcase-products"
        className="mx-auto w-full max-w-7xl flex-1 scroll-mt-32 px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8"
      >

        {filtering && !firstLoad && (
          <div className="mb-6 flex items-center justify-between gap-3">
            <p className="text-sm text-content-muted" aria-live="polite">
              {showcase.loading
                ? t("searching")
                : t.rich(
                    debouncedSearch && category
                      ? "resultsForIn"
                      : debouncedSearch
                        ? "resultsFor"
                        : category
                          ? "resultsIn"
                          : "results",
                    {
                      count: showcase.total,
                      n: fmt.number(showcase.total),
                      query: debouncedSearch,
                      category: category ?? "",
                      b: (chunks) => <span className="font-semibold text-content">{chunks}</span>,
                    },
                  )}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="shrink-0 text-sm font-semibold text-content underline underline-offset-4 hover:text-content-muted"
            >
              {t("clearAll")}
            </button>
          </div>
        )}

        {firstLoad ? (
          <ShowcaseGridSkeleton />
        ) : products.length === 0 && !showcase.hasMore && !showcase.loading ? (
          <EmptyState
            variant="bare"
            icon={filtering ? "solar:magnifer-linear" : "solar:box-minimalistic-linear"}
            title={filtering ? t("empty.noMatchTitle") : t("empty.noneTitle")}
            description={
              filtering
                ? t("empty.noMatchBody")
                : showcase.brand?.name
                  ? t("empty.noneBody", { brand: showcase.brand.name })
                  : t("empty.noneBodyGeneric")
            }
            action={
              filtering ? (
                <Button variant="secondary" size="md" onClick={clearFilters}>
                  {t("showAll")}
                </Button>
              ) : undefined
            }
          />
        ) : (
          // Dim, don't blank, while a new query loads: the old results hold
          // the layout and the visitor keeps their place.
          <div
            className={cn(
              "transition-opacity duration-150",
              showcase.loading && "opacity-50",
            )}
          >
            {grouped ? (
              sections.map((section, i) => {
                const count = countFor(section.title);
                return (
                  <Fragment key={section.key}>
                    <h2
                      className={cn(
                        "mb-4 flex items-baseline gap-2 text-title font-bold text-content",
                        i > 0 && "mt-10",
                      )}
                    >
                      {section.title === OTHER ? t("other") : section.title}
                      {/* The whole category's size; during a search the
                          section holds only the matches, so it's left off. */}
                      {!debouncedSearch && count !== undefined && (
                        <span className="text-sm font-medium text-content-subtle">{fmt.number(count)}</span>
                      )}
                    </h2>
                    <div className={SHOWCASE_GRID}>
                      {section.products.map((product) => (
                        <ShowcaseProductCard key={product.id} product={product} onShowQR={setQrProduct} />
                      ))}
                    </div>
                  </Fragment>
                );
              })
            ) : (
              <div className={SHOWCASE_GRID}>
                {products.map((product) => (
                  <ShowcaseProductCard key={product.id} product={product} onShowQR={setQrProduct} />
                ))}
              </div>
            )}
          </div>
        )}

        <div ref={sentinel} className="mt-10 flex min-h-10 flex-col items-center justify-center gap-3">
          {showcase.loadingMore ? (
            <span className="flex items-center gap-2 text-sm text-content-subtle">
              <Spinner size="sm" label={null} />
              {t("loadingMore")}
            </span>
          ) : hasMore && !autoLoad && !showcase.loading ? (
            <>
              <p className="text-sm text-content-muted" aria-live="polite">
                {t("showingOf", { shown: fmt.number(products.length), total: fmt.number(showcase.total) })}
              </p>
              <Button variant="secondary" size="md" onClick={loadMore}>
                {t("showMore")}
              </Button>
            </>
          ) : null}
          {!hasMore && !firstLoad && products.length > 0 && !filtering && (
            <span className="flex items-center gap-2 text-sm text-content-subtle">
              <Icon icon="solar:check-circle-linear" width={16} />
              {t("seenAll")}
            </span>
          )}
        </div>
      </main>

      <ShowcaseFooter />

      <ShareShowcaseModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={shareUrl}
        brandName={showcase.brand?.name ?? ""}
      />
      <ProductQRModal product={qrProduct} onClose={() => setQrProduct(null)} />
    </div>
  );
}
