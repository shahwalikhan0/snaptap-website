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
/** The tab's name as the seller sees it: "active" is shown as "Live". */
const LABEL = { all: "", active: "live", inactive: "inactive" } as const;

export function EmptyState({ status = "all", search = "" }: EmptyStateProps) {
  if (search) {
    return (
      <UIEmptyState
        icon="solar:magnifer-linear"
        title="No matching products"
        description={`Nothing matches “${search}”${status === "all" ? "" : ` in ${LABEL[status]} products`}. Try a different name or category.`}
      />
    );
  }
  if (status !== "all") {
    return (
      <UIEmptyState
        icon="solar:box-minimalistic-linear"
        title={`No ${LABEL[status]} products`}
        description={
          status === "active"
            ? "Products you switch on appear here. Customers can only see live products."
            : "Products you switch off appear here, hidden from customers until you turn them back on."
        }
      />
    );
  }
  return (
    <UIEmptyState
      icon="solar:box-minimalistic-linear"
      title="No products yet"
      description="Scan a physical item with the SnapTap mobile app and it will appear here automatically, ready to share as an AR experience."
    />
  );
}
