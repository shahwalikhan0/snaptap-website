import { publicApi } from "@/app/utils/api";
import { ENDPOINTS } from "@/app/utils/endpoints";
import type { ShowcasePage } from "../types";

/**
 * Two dozen per page: 12 was under three rows of the five-column desktop
 * grid, so a desktop visitor triggered a fetch almost at once.
 */
export const SHOWCASE_PAGE_SIZE = 24;

export interface ShowcaseQuery {
  /** Substring of the name or the category: the search box. */
  search: string;
  /** Exact category: a chip. `null` is every category. */
  category: string | null;
}

/** One page of a brand's public showcase, ordered by category then newest. */
export const fetchShowcasePage = async (
  brandId: string,
  page: number,
  { search, category }: ShowcaseQuery,
): Promise<ShowcasePage> => {
  const res = await publicApi.get<ShowcasePage>(ENDPOINTS.PRODUCT_SHOWCASE(brandId), {
    params: {
      page,
      limit: SHOWCASE_PAGE_SIZE,
      ...(search && { search }),
      ...(category && { category }),
    },
  });
  // Every product carries the brand's product currency, so a tile can label
  // its price without knowing which page it came from.
  const currency = res.data.currency ?? res.data.brand?.currency;
  return currency
    ? { ...res.data, products: res.data.products.map((p) => ({ ...p, currency })) }
    : res.data;
};
