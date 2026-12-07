/**
 * Design-system primitives. Import from the barrel, not the individual files:
 *   import { Button, Input, Card } from "@/app/app/components/ui";
 *
 * See DESIGN_SYSTEM.md for tokens and conventions.
 */

// ── Controls ──
export { Button, ButtonLink } from "./Button";
export { Input, type InputProps } from "./Input";
export { Textarea, type TextareaProps } from "./Textarea";
export { Select, type SelectProps, type SelectOption } from "./Select";
export { SegmentedControl, type SegmentedItem } from "./SegmentedControl";

// ── Surfaces ──
export { Card, CardHeader, CardTitle, CardFooter } from "./Card";
export { PageHeader } from "./PageHeader";

// ── Feedback & status ──
export { Badge } from "./Badge";
export { Alert } from "./Alert";
export { EmptyState } from "./EmptyState";
export { Spinner, SpinnerBlock } from "./Spinner";
export { Skeleton, SkeletonList } from "./Skeleton";

// ── Media ──
export { Avatar } from "./Avatar";

// ── Shared styling ──
export { tileClasses } from "./tileStyles";
export {
  controlClasses,
  labelClasses,
  hintClasses,
  errorClasses,
} from "./fieldStyles";
