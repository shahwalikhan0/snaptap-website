import api from "@/app/utils/api";
import { ENDPOINTS } from "@/app/utils/endpoints";
import type { SortKey, StatusFilter } from "../types";

export async function fetchProducts(
  page: number,
  limit: number,
  search: string,
  status: StatusFilter,
  sort: SortKey = "newest",
) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search,
    status,
    sort,
  });
  return api.get(`${ENDPOINTS.PRODUCT_LIST}?${query}`);
}

export async function fetchProductDetail(productId: string) {
  return api.get(ENDPOINTS.PRODUCT_DETAIL(productId));
}

export async function updateProduct(productId: string, formData: FormData) {
  return api.put(ENDPOINTS.PRODUCT_UPDATE(productId), formData);
}

/** Show or hide a product. The update endpoint validates only the fields sent. */
export async function setProductActive(productId: number, isActive: boolean) {
  const body = new FormData();
  body.append("is_active", String(isActive));
  return api.put(ENDPOINTS.PRODUCT_UPDATE(String(productId)), body);
}

export async function deleteProduct(productId: string) {
  return api.delete(ENDPOINTS.PRODUCT_DELETE(productId));
}
