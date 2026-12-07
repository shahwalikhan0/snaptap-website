"use client";

import { Icon } from "@iconify/react";
import { Avatar, Button, Input, Skeleton } from "@/app/app/components/ui";

interface ShowcaseHeaderProps {
  brandName: string;
  loading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onShare: () => void;
}

/**
 * Sticky top bar: who this is, a search pill, and Share.
 *
 * One row at every width, like a marketplace app's store header. On a phone
 * the brand name drops (the hero right below says it in large type) so the
 * search field gets the room — it is the thing a visitor actually uses.
 */
export function ShowcaseHeader({
  brandName,
  loading,
  search,
  onSearchChange,
  onShare,
}: ShowcaseHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-surface-line bg-surface-card/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:w-56 lg:w-64">
          {loading ? (
            <Skeleton circle className="size-8 shrink-0" />
          ) : (
            <Avatar
              name={brandName}
              size="sm"
              className="shrink-0 border-transparent bg-brand text-content-on-brand"
            />
          )}
          {loading ? (
            <Skeleton className="hidden h-4 w-28 sm:block" />
          ) : (
            <span className="hidden truncate text-sm font-semibold text-content sm:block">
              {brandName}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 sm:mx-auto sm:max-w-xl">
          <Input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={brandName ? `Search ${brandName}` : "Search products"}
            aria-label="Search products"
            leading={<Icon icon="solar:magnifer-linear" width={18} />}
            trailing={
              search ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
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

        <div className="flex justify-end sm:w-56 lg:w-64">
          <Button
            variant="secondary"
            size="sm"
            onClick={onShare}
            aria-label="Share this showcase"
            className="h-11 px-3 sm:h-9 sm:px-4"
          >
            <Icon icon="solar:share-linear" width={17} />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
