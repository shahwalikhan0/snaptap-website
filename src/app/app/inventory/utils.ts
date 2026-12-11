import type { SortKey } from "./types";

/**
 * The AR viewer link is a real URL only once the 3D conversion has finished;
 * until then `model_url` holds a placeholder.
 */
export const isModelReady = (url: string | null | undefined): url is string =>
  typeof url === "string" && /^https?:\/\//.test(url);

/** Sort orders; labels live in `inventory.sort.<key>`. */
export const SORT_OPTIONS: SortKey[] = [
  "newest",
  "oldest",
  "name_asc",
  "name_desc",
  "price_desc",
  "price_asc",
];
