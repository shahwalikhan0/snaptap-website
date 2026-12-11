"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { Button, Input, Skeleton } from "@/app/app/components/ui";
import type { ShowcaseBrand } from "../types";
import { BrandMark } from "./BrandMark";

/** The header's fixed height. The category row sticks right under it. */
export const SHOWCASE_HEADER_HEIGHT = "h-16";

interface ShowcaseHeaderProps {
  brand: ShowcaseBrand | null;
  loading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onShare: () => void;
}

/**
 * Sticky top bar: who this is, a search pill, and Share.
 *
 * One row at every width, like a marketplace app's store header. Below `lg`
 * the brand name drops to just the logo (the store header below says it in
 * large type) so the search field gets the room — it is the thing a visitor
 * actually uses. It used to keep 224px a side from `sm`, which left a tablet
 * a search box that showed "Search Oa".
 */
export function ShowcaseHeader({
  brand,
  loading,
  search,
  onSearchChange,
  onShare,
}: ShowcaseHeaderProps) {
  const t = useTranslations("showcase.header");
  return (
    <header className={`sticky top-0 z-40 ${SHOWCASE_HEADER_HEIGHT} border-b border-surface-line bg-surface-card/90 backdrop-blur-md`}>
      <div className="mx-auto flex h-full max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <div className="flex min-w-0 shrink-0 items-center gap-2.5 lg:w-64">
          {loading || !brand ? (
            <Skeleton className="size-8 shrink-0 rounded-control" />
          ) : (
            <BrandMark brand={brand} className="size-8 rounded-control text-xs" />
          )}
          {loading || !brand ? (
            <Skeleton className="hidden h-4 w-28 lg:block" />
          ) : (
            <span className="hidden truncate text-sm font-semibold text-content lg:block">
              {brand.name}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 lg:mx-auto lg:max-w-xl">
          <Input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={brand ? t("searchBrand", { brand: brand.name }) : t("search")}
            aria-label={t("search")}
            leading={<Icon icon="solar:magnifer-linear" width={18} />}
            trailing={
              search ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label={t("clearSearch")}
                  className="pointer-events-auto flex size-6 items-center justify-center rounded-full bg-surface-line text-content-muted transition-colors hover:bg-surface-line-strong hover:text-content"
                >
                  <Icon icon="lucide:x" width={12} />
                </button>
              ) : undefined
            }
            // A search field is the one input that takes the pill shape: in
            // a header it is the primary control, and every marketplace app
            // draws it this way. The native clear "x" is hidden so it doesn't
            // double up with ours.
            className="h-11 rounded-full bg-surface-inset outline-transparent hover:outline-surface-line-strong focus:bg-surface-card focus:outline-brand [&::-webkit-search-cancel-button]:hidden"
          />
        </div>

        <div className="flex shrink-0 justify-end lg:w-64">
          <Button
            variant="secondary"
            size="sm"
            onClick={onShare}
            aria-label={t("shareAria")}
            className="h-11 px-3 sm:h-9 sm:px-4"
          >
            <Icon icon="solar:share-linear" width={17} />
            <span className="hidden sm:inline">{t("share")}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
