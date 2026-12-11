import { cn } from "@/app/utils/cn";

/**
 * The tile: a compact bordered card for one item in a grid of peers — a plan
 * to choose, a product in the inventory.
 *
 * It started as the plan options in the billing checkout and became shared
 * when the pricing page and the inventory grid adopted the same look. A class
 * builder rather than a component, like `controlClasses`, because a tile is
 * sometimes a `<button>` (choosing a plan), sometimes a `<Link>` (opening a
 * product) and sometimes a plain `<div>` holding its own buttons — and a
 * polymorphic wrapper would cost more than it saves.
 *
 * - `selected`: a 2px brand ring replaces the hairline. The border goes
 *   transparent rather than away, so selecting doesn't shift the content.
 * - `interactive`: the hairline darkens on hover. Leave it off for a tile
 *   that is not itself clickable, or the hover promises a click that isn't
 *   there.
 */
export const tileClasses = ({
  selected = false,
  interactive = false,
}: { selected?: boolean; interactive?: boolean } = {}) =>
  cn(
    "flex flex-col rounded-brand border bg-surface-card text-start transition-[border-color,box-shadow]",
    selected
      ? "border-transparent ring-2 ring-brand"
      : "border-surface-line",
    !selected && interactive && "hover:border-surface-line-strong",
    interactive &&
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-page",
  );
