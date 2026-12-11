import { useTranslations } from "next-intl";
import { EmptyState as UIEmptyState } from "@/app/app/components/ui";

interface EmptyStateProps {
  /** The tab in effect. Anything but "all" means the catalog may not be empty. */
  status?: "all" | "active" | "inactive";
  /** The search in effect, if any. */
  search?: string;
}

/**
 * The inventory's own copy, wrapping the shared primitive.
 *
 * Kept as a named component rather than inlined at the call site so the
 * wording lives next to the feature it describes — a seller reading this has
 * not opened the iOS app yet, and the sentence is the only place that says
 * scanning is how products get here.
 *
 * A filtered view that comes back empty says so instead of "No products yet":
 * telling a seller with forty products that they have none, because the
 * Inactive tab happens to be empty, reads as data loss.
 */
export function EmptyState({ status = "all", search = "" }: EmptyStateProps) {
  // "active" is shown to the seller as "Live".
  const t = useTranslations("inventory.empty");
  if (search) {
    return (
      <UIEmptyState
        icon="solar:magnifer-linear"
        title={t("noMatchTitle")}
        description={
          status === "all"
            ? t("noMatchBody", { search })
            : t(`noMatchBody_${status}`, { search })
        }
      />
    );
  }
  if (status !== "all") {
    return (
      <UIEmptyState
        icon="solar:box-minimalistic-linear"
        title={t(`${status}Title`)}
        description={t(`${status}Body`)}
      />
    );
  }
  return (
    <UIEmptyState
      icon="solar:box-minimalistic-linear"
      title={t("noneTitle")}
      description={t("noneBody")}
    />
  );
}
