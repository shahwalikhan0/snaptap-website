"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import axios from "axios";

import { fetchProducts as fetchProductsApi } from "./services/inventoryApi";
import type { Product } from "./types";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import { InventoryHeader } from "./components/InventoryHeader";
import { EmptyState } from "./components/EmptyState";
import { ProductCard } from "./components/ProductCard";
import { Skeleton, SkeletonList, Spinner } from "@/app/app/components/ui";

export default function InventoryPage() {
  const router = useRouter();
  const { isLoggedIn, Admin, isInitialized } = useAdmin();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchProducts = async (pageNum: number, currentSearch: string, currentStatus: string) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const res = await fetchProductsApi(pageNum, 10, currentSearch, currentStatus);
      const newProducts: Product[] = res.data?.data || res.data || [];
      const hasMoreData = res.data?.hasMore ?? (newProducts.length === 10);

      setProducts(prev => pageNum === 1 ? newProducts : [...prev, ...newProducts]);
      setHasMore(hasMoreData);
    } catch (err: unknown) {
      console.error("Failed to load products:", err);
      if (axios.isAxiosError(err) && err.code === 'ERR_NETWORK') {
        toast.error("Server unreachable. Check your connection.");
      } else {
        toast.error("Failed to load products. Try again.");
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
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

  const stats = useMemo(() => {
    return {
      total: products.length,
      active: products.filter(p => p.is_active).length,
      inactive: products.filter(p => !p.is_active).length
    };
  }, [products]);

  if (loading) {
    return (
      <div className="px-4 pt-8 pb-20 sm:px-8 lg:px-12">
        {/* A skeleton list, not a spinner: the shape of what is coming is
            already known, so showing it avoids the page jumping when the
            rows land. SkeletonList's default row height is ProductCard's. */}
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 space-y-3">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <SkeletonList count={5} />
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-8 pb-20 sm:px-8 lg:px-12">
      {/* max-w-5xl, matching the detail page: list rows read badly stretched
          to 1280px, and the header stays aligned with them at this width. */}
      <div className="max-w-5xl mx-auto">
        <InventoryHeader 
          search={search} 
          setSearch={setSearch} 
          statusFilter={statusFilter} 
          setStatusFilter={setStatusFilter}
          stats={stats}
          Admin={Admin}
        />

        {/* Content Section */}
        {products.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="flex flex-col gap-3">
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
      </div>
    </div>
  );
}
