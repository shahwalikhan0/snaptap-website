"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/app/utils/cn";
import axios from "axios";

import { fetchProducts as fetchProductsApi } from "./services/inventoryApi";
import type { Product } from "./types";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import { InventoryHeader } from "./components/InventoryHeader";
import { EmptyState } from "./components/EmptyState";
import { ProductCard, INVENTORY_GRID } from "./components/ProductCard";
import { Skeleton, Spinner } from "@/app/app/components/ui";
import { ProductTileSkeleton } from "@/app/app/components/products/ProductTile";
import { AdminPage } from "@/app/app/components/admin/AdminPage";

type StatusFilter = "all" | "active" | "inactive";

export default function InventoryPage() {
  const router = useRouter();
  const { isLoggedIn, Admin, isInitialized } = useAdmin();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [debouncedSearch, setDebouncedSearch] = useState(search);

  // True once the first page has landed. Until then the whole screen is a
  // skeleton; after it, a tab or search change must leave the header (and
  // the focused search box) mounted and swap only the list. Returning the
  // full-page skeleton on every refetch is what made switching tabs flash
  // the entire screen.
  const [hasLoaded, setHasLoaded] = useState(false);

  // Every request carries an id and only the latest may write. Switching
  // All -> Active -> Inactive quickly otherwise lets a slow "Active" response
  // land last and fill the Inactive tab with active products.
  const requestId = useRef(0);

  // Per-tab totals from the server. These used to be counted from the loaded
  // list, so selecting "Active" made the "All" tab show the active count and
  // "Inactive" drop to 0 — and they only ever counted the pages loaded so far.
  const [counts, setCounts] = useState<Record<StatusFilter, number> | null>(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchProducts = async (pageNum: number, currentSearch: string, currentStatus: string) => {
    const id = ++requestId.current;
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const res = await fetchProductsApi(pageNum, 10, currentSearch, currentStatus);
      if (id !== requestId.current) return;
      const newProducts: Product[] = res.data?.data || res.data || [];
      const hasMoreData = res.data?.hasMore ?? (newProducts.length === 10);

      setProducts(prev => pageNum === 1 ? newProducts : [...prev, ...newProducts]);
      setHasMore(hasMoreData);
      if (pageNum === 1) setHasLoaded(true);
    } catch (err: unknown) {
      if (id !== requestId.current) return;
      console.error("Failed to load products:", err);
      if (axios.isAxiosError(err) && err.code === 'ERR_NETWORK') {
        toast.error("Server unreachable. Check your connection.");
      } else {
        toast.error("Failed to load products. Try again.");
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
      const results = await Promise.all(
        statuses.map((s) => fetchProductsApi(1, 1, "", s)),
      );
      const totalOf = (r: (typeof results)[number]) =>
        Number(r.data?.total ?? 0);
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
        toast.error("Please log in to access your inventory.");
      }
      router.push(`/app/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    hasMounted.current = true;
    setPage(1);
    fetchProducts(1, debouncedSearch, statusFilter);
  }, [Admin?.id, isLoggedIn, isInitialized, router, debouncedSearch, statusFilter]);

  useEffect(() => {
    if (isInitialized && isLoggedIn) fetchCounts();
  }, [Admin?.id, isLoggedIn, isInitialized]);

  useEffect(() => {
    if (page > 1) {
      fetchProducts(page, debouncedSearch, statusFilter);
    }
  }, [page]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );
    
    const target = document.querySelector("#inventory-load-more");
    if (target) observer.observe(target);
    
    return () => {
      if (target) observer.unobserve(target);
    };
  }, [hasMore, loading, loadingMore]);

  if (!hasLoaded) {
    return (
      // Tile-shaped skeletons, not a spinner: the shape of what is coming
      // is known, so showing it keeps the page from jumping when the tiles
      // land. Same grid classes as the real one.
      <AdminPage>
          <div className="mb-8 space-y-3">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className={INVENTORY_GRID}>
            {Array.from({ length: 8 }, (_, i) => (
              <ProductTileSkeleton key={i} />
            ))}
          </div>
      </AdminPage>
    );
  }

  return (
    <AdminPage>
        <InventoryHeader 
          search={search} 
          setSearch={setSearch} 
          statusFilter={statusFilter} 
          setStatusFilter={setStatusFilter}
          counts={counts}
          Admin={Admin}
        />

        {/* Content Section. While a new tab or search loads, the current
            rows stay and dim rather than unmounting, so nothing above them
            moves; the new rows replace them in place when they arrive. */}
        {products.length === 0 && !loading ? (
          <EmptyState status={statusFilter} search={debouncedSearch.trim()} />
        ) : (
          <>
            <div
              aria-busy={loading}
              className={cn(
                INVENTORY_GRID,
                "transition-opacity duration-150",
                loading && "pointer-events-none opacity-50",
              )}
            >
              {products.map((product) => (
                <ProductCard key={product?.id} product={product} />
              ))}
            </div>

            {/* Infinite Scroll Trigger */}
            <div id="inventory-load-more" className="h-16 mt-8 flex items-center justify-center">
              {loadingMore && (
                <div className="flex items-center gap-2 text-content-subtle">
                  <Spinner size="sm" label={null} />
                  <span className="text-xs font-semibold">Loading more…</span>
                </div>
              )}
              {!hasMore && products.length > 0 && (
                <div className="flex items-center gap-2 text-content-disabled">
                  <div className="h-px w-8 bg-surface-line" />
                  <p className="text-xs font-semibold uppercase tracking-wider">
                    End of inventory
                  </p>
                  <div className="h-px w-8 bg-surface-line" />
                </div>
              )}
            </div>
          </>
        )}
    </AdminPage>
  );
}
