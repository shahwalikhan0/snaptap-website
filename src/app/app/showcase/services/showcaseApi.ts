import { publicApi } from "@/app/utils/api";
import { ENDPOINTS } from "@/app/utils/endpoints";
import type { ShowcasePage } from "../types";

export const SHOWCASE_PAGE_SIZE = 12;

/**
 * One page of a brand's public showcase. The server's `search` matches the
 * product name **or** its category, which is what lets a category chip filter
 * server-side instead of only over the pages already loaded.
 */
export const fetchShowcasePage = async (
  brandId: string,
  page: number,
  search: string,
): Promise<ShowcasePage> => {
  const res = await publicApi.get<ShowcasePage>(
    ENDPOINTS.PRODUCT_SHOWCASE(brandId),
    { params: { page, limit: SHOWCASE_PAGE_SIZE, search } },
  );
  return res.data;
};
