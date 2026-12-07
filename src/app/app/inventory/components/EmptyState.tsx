import { EmptyState as UIEmptyState } from "@/app/app/components/ui";

/**
 * The inventory's own copy, wrapping the shared primitive.
 *
 * Kept as a named component rather than inlined at the call site so the
 * wording lives next to the feature it describes — a seller reading this has
 * not opened the iOS app yet, and the sentence is the only place that says
 * scanning is how products get here.
 */
export function EmptyState() {
  return (
    <UIEmptyState
      icon="solar:box-minimalistic-linear"
      title="No products yet"
      description="Scan a physical item with the SnapTap mobile app and it will appear here automatically, ready to share as an AR experience."
    />
  );
}
