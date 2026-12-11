import api from "@/app/utils/api";
import { ENDPOINTS } from "@/app/utils/endpoints";
import { AxiosError } from "axios";

// ---- request / response shapes ----

export interface ProfileUpdatePayload {
  name: string | undefined;
  username: string | undefined;
  description: string | undefined;
  image_url: string | null;
}

/**
 * Descriptive fields only. Never add `subscribed_package_id`: the same
 * endpoint changes the plan when that key is present, and the form used to
 * send it from the login-time `brand` cookie — which failed every save with
 * "Invalid package selected" when the cookie held `null`, and could move a
 * brand back to an older plan with no billing step when it didn't.
 */
export interface BrandUpdatePayload {
  website_url: string;
  category: string;
  phone: string;
  /**
   * ISO 3166-1 alpha-2, from GET /country (the server rejects anything else).
   * Decides the billing currency — there is no billing-currency field.
   */
  country: string;
  location: string;
  /** Any enabled currency; only relabels product prices. */
  product_currency: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface DeleteAccountPayload {
  password: string;
}

// ---- API calls ----

export async function fetchBrandDetail() {
  const res = await api.get(ENDPOINTS.BRAND_DETAIL);
  return res.data;
}

export async function updateProfile(payload: ProfileUpdatePayload) {
  const response = await api.put(ENDPOINTS.BRAND_UPDATE, payload);
  return response.data;
}

export async function updateBrandDetail(payload: BrandUpdatePayload) {
  const response = await api.put(ENDPOINTS.BRAND_UPDATE_DETAIL, payload);
  return response.data;
}

export async function changePassword(payload: ChangePasswordPayload) {
  const response = await api.put(ENDPOINTS.BRAND_CHANGE_PASSWORD, payload);
  return response.data;
}

export async function deactivateAccount() {
  const response = await api.put(ENDPOINTS.BRAND_DEACTIVATE);
  return response.data;
}

export async function deleteAccount(payload: DeleteAccountPayload) {
  const response = await api.delete(ENDPOINTS.BRAND_DELETE, {
    data: payload,
  });
  return response.data;
}

// ---- error helper ----

export function getApiErrorMessage(
  err: unknown,
  fallback: string,
): string {
  if (err instanceof AxiosError) {
    return err.response?.data?.error ?? fallback;
  }
  return fallback;
}
