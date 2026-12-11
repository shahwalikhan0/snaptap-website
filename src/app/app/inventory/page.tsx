"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/app/utils/cn";
import axios from "axios";

import { fetchProducts as fetchProductsApi, setProductActive } from "./services/inventoryApi";
import type { Product, SortKey, StatusFilter, ViewMode } from "./types";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { useRouter } from "next/navigation";
import { toast } from "@/app/utils/toast";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";

import { InventoryHeader } from "./components/InventoryHeader";
import { EmptyState } from "./components/EmptyState";
import { ProductCard, INVENTORY_GRID } from "./components/ProductCard";
import { ProductList, ProductListSkeleton } from "./components/ProductList";
import { Skeleton, Spinner } from "@/app/app/components/ui";
import { ProductTileSkeleton } from "@/app/app/components/products/ProductTile";
import { AdminPage } from "@/app/app/components/admin/AdminPage";

/** 12 fills whole rows at 2, 3 and 4 columns; 10 left a ragged last row. */
const PAGE_SIZE = 12;
const VIEW_KEY = "snaptap.inventory.view";

export default function InventoryPage() {
  const router = useRouter();
  const { isLoggedIn, Admin, isInitialized } = useAdmin();
  const t = useTranslations("inventory");
  const fmt = useFormat();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<ViewMode>("grid");
  /** Matches for the current tab + search, from the server. */
  const [total, setTotal] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [debouncedSearch, setDebouncedSearch] = useState(search);

  // True once the first page has landed. Until then the whole screen is a
  // skeleton; after it, a tab or search change must leave the header (and
  // the focused search box) mounted and swap only the list. Returning the
  // full-page skeleton on every refetch is what made switching tabs flash
  // the entire screen.
  const [hasLoaded, setHasLoaded] = useState(false);

  // Every request carries an id and only the latest may write. Switching
  // All -> Live -> Inactive quickly otherwise lets a slow "Live" response
  // land last and fill the Inactive tab with live products.
  const requestId = useRef(0);

  // Per-tab totals from the server. These used to be counted from the loaded
  // list, so selecting "Active" made the "All" tab show the active count and
  // "Inactive" drop to 0 — and they only ever counted the pages loaded so far.
  const [counts, setCounts] = useState<Record<StatusFilter, number> | null>(null);

  // The layout is a preference of this seller on this device, so it outlives
  // the visit. Read after mount: the server render can't see localStorage.
  useEffect(() => {
    const saved = localStorage.getItem(VIEW_KEY);
    if (saved === "grid" || saved === "list") setView(saved);
  }, []);
  const changeView = (v: ViewMode) => {
    setView(v);
    localStorage.setItem(VIEW_KEY, v);
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchProducts = async (
    pageNum: number,
    currentSearch: string,
    currentStatus: StatusFilter,
    currentSort: SortKey,
  ) => {
    const id = ++requestId.current;
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const res = await fetchProductsApi(pageNum, PAGE_SIZE, currentSearch, currentStatus, currentSort);
      if (id !== requestId.current) return;
      // The list response carries the brand's product currency once; each
      // product gets it so every price cell can label itself.
      const listCurrency: string | undefined = res.data?.currency;
      const newProducts: Product[] = (res.data?.data || res.data || []).map((p: Product) =>
        listCurrency ? { ...p, currency: listCurrency } : p,
      );
      const hasMoreData = res.data?.hasMore ?? newProducts.length === PAGE_SIZE;

      setProducts((prev) => (pageNum === 1 ? newProducts : [...prev, ...newProducts]));
      setHasMore(hasMoreData);
      if (res.data?.total !== undefined) setTotal(Number(res.data.total));
      if (pageNum === 1) setHasLoaded(true);
    } catch (err: unknown) {
      if (id !== requestId.current) return;
      console.error("Failed to load products:", err);
      if (axios.isAxiosError(err) && err.code === "ERR_NETWORK") {
        toast.error(t("toast.unreachable"));
      } else {
        toast.error(t("toast.loadFailed"));
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  // One row per status is enough: the server returns `total` with every page.
  const fetchCounts = async () => {
    try {
      const statuses: StatusFilter[] = ["all", "active", "inactive"];
      const results = await Promise.all(statuses.map((s) => fetchProductsApi(1, 1, "", s)));
      const totalOf = (r: (typeof results)[number]) => Number(r.data?.total ?? 0);
      setCounts({
        all: totalOf(results[0]),
        active: totalOf(results[1]),
        inactive: totalOf(results[2]),
      });
    } catch {
      // Counts are decoration; the list itself reports load failures.
    }
  };

  const hasMounted = useRef(false);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isLoggedIn) {
      if (!hasMounted.current) {
        toast.error(t("toast.loginRequired"));
      }
      router.push(`/app/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    hasMounted.current = true;
    setPage(1);
    fetchProducts(1, debouncedSearch, statusFilter, sort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Admin?.id, isLoggedIn, isInitialized, router, debouncedSearch, statusFilter, sort]);

  useEffect(() => {
    if (isInitialized && isLoggedIn) fetchCounts();
  }, [Admin?.id, isLoggedIn, isInitialized]);

  useEffect(() => {
    if (page > 1) {
      fetchProducts(page, debouncedSearch, statusFilter, sort);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 },
    );

    const target = document.querySelector("#inventory-load-more");
    if (target) observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [hasMore, loading, loadingMore]);

  /**
   * Live <-> Inactive from the "⋯" menu. The product is updated in place; on
   * a tab it no longer belongs to (hiding it while on "Live"), it leaves the
   * list, and the tab counts are re-read so they stay true.
   */
  const toggleActive = async (product: Product) => {
    const next = !product.is_active;
    setBusyId(product.id);
    try {
      await setProductActive(product.id, next);
      const leavesTab =
        (statusFilter === "active" && !next) || (statusFilter === "inactive" && next);
      setProducts((prev) =>
        leavesTab
          ? prev.filter((p) => p.id !== product.id)
          : prev.map((p) => (p.id === product.id ? { ...p, is_active: next } : p)),
      );
      if (leavesTab) setTotal((t) => (t === null ? t : Math.max(0, t - 1)));
      fetchCounts();
      toast.success(next ? t("toast.nowLive", { name: product.name }) : t("toast.nowHidden", { name: product.name }));
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.response?.data?.error : undefined;
      toast.error(message || t("toast.updateFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const listSkeleton =
    view === "list" ? (
      <ProductListSkeleton />
    ) : (
      <div className={INVENTORY_GRID}>
        {Array.from({ length: 8 }, (_, i) => (
          <ProductTileSkeleton key={i} />
        ))}
      </div>
    );

  if (!hasLoaded) {
    return (
      // Shaped skeletons, not a spinner: the shape of what is coming is
      // known, so showing it keeps the page from jumping when data lands.
      <AdminPage>
        <div className="mb-6 space-y-3">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-64" />
          <div className="flex justify-between gap-3 pt-5">
            <Skeleton className="h-10 w-64 rounded-full" />
            <Skeleton className="hidden h-10 w-96 rounded-full md:block" />
          </div>
        </div>
        {listSkeleton}
      </AdminPage>
    );
  }

  const query = debouncedSearch.trim();

  return (
    <AdminPage>
      <InventoryHeader
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        sort={sort}
        setSort={setSort}
        view={view}
        setView={changeView}
        counts={counts}
        Admin={Admin}
      />

      {/* What the search matched, with a way out — the search box can scroll
          away, this line sits right above the results. */}
      {query && total !== null && products.length > 0 && (
        <p className="-mt-2 mb-4 text-sm text-content-muted">
          {t.rich("results", {
            count: total,
            n: fmt.number(total),
            query,
            q: (chunks) => <span className="font-medium text-content">{chunks}</span>,
          })}
          <button
            type="button"
            onClick={() => setSearch("")}
            className="ms-2 font-medium text-brand-text hover:underline"
          >
            {t("clear")}
          </button>
        </p>
      )}

      {/* While a new tab, search or sort loads, the current rows stay and dim
          rather than unmounting, so nothing above them moves; the new rows
          replace them in place when they arrive. */}
      {products.length === 0 && !loading ? (
        <EmptyState status={statusFilter} search={query} />
      ) : (
        <>
          <div
            aria-busy={loading}
            className={cn(
              "transition-opacity duration-150",
              loading && "pointer-events-none opacity-50",
            )}
          >
            {view === "list" ? (
              <ProductList products={products} onToggleActive={toggleActive} busyId={busyId} />
            ) : (
              <div className={INVENTORY_GRID}>
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onToggleActive={toggleActive}
                    busy={busyId === product.id}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Infinite scroll trigger */}
          <div id="inventory-load-more" className="mt-8 flex h-16 items-center justify-center">
            {loadingMore && (
              <div className="flex items-center gap-2 text-content-subtle">
                <Spinner size="sm" label={null} />
                <span className="text-sm">{t("loadingMore")}</span>
              </div>
            )}
            {!hasMore && products.length > PAGE_SIZE && (
              <p className="text-sm text-content-subtle">
                {t("allLoaded", { n: fmt.number(total ?? products.length) })}
              </p>
            )}
          </div>
        </>
      )}
    </AdminPage>
  );
}
