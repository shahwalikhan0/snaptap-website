import type { SortKey } from "./types";

/**
 * The AR viewer link is a real URL only once the 3D conversion has finished;
 * until then `model_url` holds a placeholder.
 */
export const isModelReady = (url: string | null | undefined): url is string =>
  typeof url === "string" && /^https?:\/\//.test(url);

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest first" },
  { key: "oldest", label: "Oldest first" },
  { key: "name_asc", label: "Name, A–Z" },
  { key: "name_desc", label: "Name, Z–A" },
  { key: "price_desc", label: "Price, high to low" },
  { key: "price_asc", label: "Price, low to high" },
];

export const formatShortDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";
