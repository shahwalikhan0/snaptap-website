"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";

import { Badge, Skeleton } from "@/app/app/components/ui";
import { ProductThumb } from "@/app/app/components/products/ProductThumb";
import { cn } from "@/app/utils/cn";
import { useMoney } from "@/app/hooks/useMoney";
import type { Product } from "../types";
import { isModelReady } from "../utils";
import { ProductActions } from "./ProductActions";

/**
 * Columns from `md` up: product, status, 3D model, price, added, actions.
 * Below `md` a row is a thumbnail, two lines of text, and the menu.
 */
const COLUMNS = "md:grid-cols-[minmax(0,1fr)_104px_136px_96px_112px_32px]";

function StatusBadge({ active }: { active: boolean }) {
  const t = useTranslations("inventory.status");
  return <Badge tone={active ? "success" : "neutral"}>{active ? t("live") : t("inactive")}</Badge>;
}

function ModelState({ ready }: { ready: boolean }) {
  const t = useTranslations("inventory.model");
  return ready ? (
    <span className="inline-flex items-center gap-1.5 text-sm text-content-muted">
      <Icon icon="solar:check-circle-linear" width={16} className="text-success-text" />
      {t("ready")}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-sm text-warning-text">
      <Icon icon="solar:refresh-circle-linear" width={16} />
      {t("processing")}
    </span>
  );
}

function HeaderCell({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={cn("text-xs font-medium text-content-muted", className)}>{children}</div>;
}

interface ProductListProps {
  products: Product[];
  onToggleActive: (product: Product) => void;
  busyId: number | null;
}

/**
 * The inventory as a table, for scanning and comparing — the list half of
 * the grid/list toggle. The grid sells the picture; this answers "which of
 * my products are live, priced, and ready in AR" at a glance.
 *
 * Built from CSS-grid rows rather than a <table>: each row is one link to the
 * product (a stretched link over the row), which a table row can't be.
 */
export function ProductList({ products, onToggleActive, busyId }: ProductListProps) {
  const money = useMoney();
  const fmt = useFormat();
  const t = useTranslations("inventory");
  return (
    <div className="overflow-hidden rounded-card border border-surface-line bg-surface-card">
      <div
        className={cn(
          "hidden items-center gap-x-4 border-b border-surface-line bg-surface-inset px-4 py-2.5 md:grid",
          COLUMNS,
        )}
      >
        <HeaderCell>{t("list.product")}</HeaderCell>
        <HeaderCell>{t("list.status")}</HeaderCell>
        <HeaderCell>{t("list.model")}</HeaderCell>
        <HeaderCell className="text-end">{t("list.price")}</HeaderCell>
        <HeaderCell>{t("list.added")}</HeaderCell>
        <HeaderCell />
      </div>

      <ul className="divide-y divide-surface-line">
        {products.map((p) => {
          const ready = isModelReady(p.model_url);
          const hasPrice = p.price !== null && p.price !== undefined && p.price !== "";
          return (
            <li
              key={p.id}
              className={cn(
                "relative grid grid-cols-[minmax(0,1fr)_32px] items-center gap-x-4 px-4 py-3 transition-colors",
                "hover:bg-surface-card-hover has-[a:focus-visible]:bg-surface-card-hover",
                "has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-inset has-[a:focus-visible]:ring-brand",
                COLUMNS,
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <ProductThumb src={p.image_url} />
                <div className="min-w-0">
                  <Link
                    href={`/app/inventory/${p.id}`}
                    className="block truncate font-semibold text-content outline-none after:absolute after:inset-0"
                  >
                    {p.name}
                  </Link>
                  <p className="truncate text-sm text-content-muted">
                    {p.category}
                    {/* Below md the columns are gone; carry the essentials here. */}
                    <span className="md:hidden">
                      {hasPrice && <> · {money.price(p.price, p.currency)}</>}
                      {" · "}
                      <span className={p.is_active ? "text-success-text" : undefined}>
                        {p.is_active ? t("status.live") : t("status.inactive")}
                      </span>
                      {!ready && <span className="text-warning-text"> · {t("model.processing3d")}</span>}
                    </span>
                  </p>
                </div>
              </div>

              <div className="hidden md:block">
                <StatusBadge active={p.is_active} />
              </div>
              <div className="hidden md:block">
                <ModelState ready={ready} />
              </div>
              <div className="hidden text-end text-sm font-semibold tabular-nums text-content md:block">
                {hasPrice ? money.price(p.price, p.currency) : <span className="text-content-disabled">—</span>}
              </div>
              <div className="hidden text-sm text-content-muted md:block">
                {fmt.date(p.created_at) || "—"}
              </div>

              <ProductActions
                product={p}
                onToggleActive={onToggleActive}
                busy={busyId === p.id}
                className="relative z-10"
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The list's loading shape. */
export function ProductListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-card border border-surface-line bg-surface-card">
      <div className="hidden h-10 border-b border-surface-line bg-surface-inset md:block" />
      <div className="divide-y divide-surface-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-12 rounded-control" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3.5 w-1/4" />
            </div>
            <Skeleton className="hidden h-5 w-16 rounded-full md:block" />
            <Skeleton className="hidden h-4 w-20 md:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
