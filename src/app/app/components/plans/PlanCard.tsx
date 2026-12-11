"use client";

import type { ReactNode } from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";
import { tileClasses } from "@/app/app/components/ui";
import { cn } from "@/app/utils/cn";
import { useMoney } from "@/app/hooks/useMoney";
import { planProductLimit, type PlanType } from "@/app/app/types/plan";

export type PlanInterval = "monthly" | "annual";

interface PlanCardProps {
  plan: PlanType;
  interval?: PlanInterval;
  /**
   * Overrides the plan's own price — the custom plan, whose price is a live
   * server quote rather than a column on the plan.
   */
  priceOverride?: number;
  /** A struck-through "was" price shown above the real one. */
  compareAt?: number;
  /** Top-right of the header when not selected, e.g. "Most popular". */
  badge?: ReactNode;

  /**
   * Selectable mode: the whole card is one `<button>` and picks the plan.
   * Pass neither for a display card that carries its own actions.
   */
  selected?: boolean;
  onSelect?: () => void;

  /** Opens the full feature list. Only in display mode — see below. */
  onShowDetails?: () => void;
  /** Extra body, between the key facts and the footer (the custom slider). */
  children?: ReactNode;
  /** The card's action, pinned to the bottom so a row of cards lines up. */
  footer?: ReactNode;
  className?: string;
}

/**
 * One plan as a tile: name, price, and the three facts that decide a plan —
 * how many products, how many views are included, and what a view costs
 * after that. Everything else lives behind "See everything included", so the
 * card stays the size of a choice rather than a brochure.
 *
 * Used for choosing a plan in billing checkout (selectable) and on the public
 * pricing page (display, with a CTA). Both used to have their own card; the
 * pricing page's had grown to a nine-bullet column per plan.
 *
 * In selectable mode the card is a `<button>`, so it must not contain another
 * one: `footer` and `onShowDetails` are ignored there.
 */
export function PlanCard({
  plan,
  interval = "monthly",
  priceOverride,
  compareAt,
  badge,
  selected,
  onSelect,
  onShowDetails,
  children,
  footer,
  className,
}: PlanCardProps) {
  const money = useMoney();
  const fmt = useFormat();
  const t = useTranslations("pricing.card");
  const cur = plan.currency;
  const selectable = typeof onSelect === "function";
  const price =
    priceOverride ??
    Number(interval === "annual" ? plan.yearly_price : plan.monthly_price);
  const products = planProductLimit(plan);
  const perView = plan.per_view_rate != null ? Number(plan.per_view_rate) : null;

  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-content">{plan.name}</span>
        {selected ? (
          <Icon icon="mdi:check-circle" className="text-brand-text" width={18} />
        ) : (
          badge
        )}
      </div>

      {compareAt !== undefined && compareAt > price && (
        <span className="mt-2 text-sm text-content-subtle line-through">
          {money.price(compareAt, cur)}
        </span>
      )}
      <div className={cn("text-2xl font-bold text-content", compareAt === undefined && "mt-2")}>
        {money.currency(price, cur)}
        <span className="text-sm font-normal text-content-muted">
          {interval === "annual" ? t("perYear") : t("perMonth")}
        </span>
      </div>

      <ul className="mt-3 space-y-1 text-sm text-content-muted">
        {products !== undefined && <li>{t("upToProducts", { n: products, count: fmt.number(products) })}</li>}
        {typeof plan.included_views === "number" && (
          <li>
            {t("viewsIncluded", {
              n: plan.included_views,
              count: fmt.number(plan.included_views),
            })}
          </li>
        )}
        {perView !== null && (
          // money.rate, not money.currency: rates are sub-cent, and rounding
          // $0.015 to "$0.02" misquotes the price by a third.
          <li className="text-content-subtle">{t("thenPerView", { rate: money.rate(perView, cur) })}</li>
        )}
      </ul>

      {children}

      {!selectable && onShowDetails && (
        <button
          type="button"
          onClick={onShowDetails}
          className="mt-3 inline-flex items-center gap-1 self-start text-sm font-semibold text-brand-text hover:underline"
        >
          {t("seeEverything")}
          <Icon className="rtl:-scale-x-100" icon="solar:alt-arrow-right-linear" width={15} />
        </button>
      )}

      {!selectable && footer && <div className="mt-auto pt-5">{footer}</div>}
    </>
  );

  if (selectable) {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={!!selected}
        className={cn(tileClasses({ selected, interactive: true }), "p-4", className)}
      >
        {body}
      </button>
    );
  }

  return (
    <div className={cn(tileClasses({ selected }), "p-5", className)}>
      {body}
    </div>
  );
}
