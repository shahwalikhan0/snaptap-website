"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { fetchShowcasePage, type ShowcaseQuery } from "../services/showcaseApi";
import type {
  ShowcaseBrand,
  ShowcaseCategory,
  ShowcaseErrorKind,
  ShowcaseProduct,
} from "../types";

interface ShowcaseState {
  brand: ShowcaseBrand | null;
  /**
   * Every category, counted over the whole showcase. The server sends it
   * with each first page whatever the filter, so it never shrinks to the one
   * chip that's selected.
   */
  categories: ShowcaseCategory[];
  uncategorized: number;
  products: ShowcaseProduct[];
  /** Matches for the current query, as the server counts them. */
  total: number;
  page: number;
  hasMore: boolean;
  /** First page of the current query in flight. */
  loading: boolean;
  loadingMore: boolean;
  error: ShowcaseErrorKind | null;
}

const INITIAL: ShowcaseState = {
  brand: null,
  categories: [],
  uncategorized: 0,
  products: [],
  total: 0,
  page: 0,
  hasMore: false,
  loading: true,
  loadingMore: false,
  error: null,
};

const classify = (err: unknown): ShowcaseErrorKind => {
  if (axios.isAxiosError(err)) {
    // 403 is the server freezing a delinquent brand's showcase.
    if (err.response?.status === 403) return "unavailable";
    if (err.response?.status === 404 || err.response?.status === 400)
      return "not-found";
  }
  return "network";
};

export interface UseShowcaseProducts extends ShowcaseState {
  loadMore: () => void;
  retry: () => void;
}

/**
 * Paginated showcase products for one brand and one query.
 *
 * Every request carries an id, and a response is dropped unless it belongs to
 * the latest request. Without that, typing "chair" and then clearing the box
 * could land the "chair" page after the unfiltered one and leave the grid
 * showing results for a query the visitor already deleted.
 */
export const useShowcaseProducts = (
  brandId: string | undefined,
  { search, category }: ShowcaseQuery,
): UseShowcaseProducts => {
  const [state, setState] = useState<ShowcaseState>(INITIAL);
  const requestId = useRef(0);
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(
    async (page: number) => {
      if (!brandId) return;
      const id = ++requestId.current;
      setState((s) =>
        page === 1
          ? { ...s, loading: true, error: null }
          : { ...s, loadingMore: true },
      );
      try {
        const data = await fetchShowcasePage(brandId, page, { search, category });
        if (id !== requestId.current) return;
        setState((s) => ({
          brand: data.brand ?? (data.brand_name ? { name: data.brand_name, logo_url: null, description: null } : s.brand),
          categories: data.categories ?? s.categories,
          uncategorized: data.uncategorized ?? s.uncategorized,
          products: page === 1 ? data.products : [...s.products, ...data.products],
          total: data.total ?? 0,
          page,
          hasMore: Boolean(data.hasMore),
          loading: false,
          loadingMore: false,
          error: null,
        }));
      } catch (err: unknown) {
        if (id !== requestId.current) return;
        setState((s) => ({
          ...s,
          loading: false,
          loadingMore: false,
          // A failed *next* page keeps what is already on screen; only a
          // failed first page replaces the grid with an error.
          error: page === 1 ? classify(err) : s.error,
          hasMore: page === 1 ? s.hasMore : false,
        }));
      }
    },
    [brandId, search, category],
  );

  useEffect(() => {
    load(1);
  }, [load, attempt]);

  // The sentinel can fire several times before React re-renders with
  // `loadingMore: true`, so the guard reads a ref rather than state.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);

  const loadMore = useCallback(() => {
    const s = latest.current;
    if (!s.hasMore || s.loading || s.loadingMore) return;
    latest.current = { ...s, loadingMore: true };
    load(s.page + 1);
  }, [load]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, loadMore, retry };
};
