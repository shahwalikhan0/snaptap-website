"use client";

import { Icon } from "@iconify/react";

import type { AdminDataType } from "@/app/app/types/admin-data";
import {
  Input,
  PageHeader,
  SegmentedControl,
  type SegmentedItem,
} from "@/app/app/components/ui";

type StatusFilter = "all" | "active" | "inactive";

interface InventoryHeaderProps {
  search: string;
  setSearch: (val: string) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (val: StatusFilter) => void;
  /** Server totals per tab; `null` until they arrive. */
  counts: Record<StatusFilter, number> | null;
  Admin: AdminDataType | null;
}

const STATUS_TABS: SegmentedItem<StatusFilter>[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
];

export function InventoryHeader({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  counts,
  Admin,
}: InventoryHeaderProps) {
  // Counts live on the tabs rather than in a separate stat strip — three
  // numbers do not earn three cards, and on the tab they label the thing
  // they count.
  const tabs = STATUS_TABS.map((tab) => ({
    ...tab,
    count: counts?.[tab.id],
  }));
  const total = counts?.all;

  return (
    <div className="mb-8">
      <PageHeader
        title="Inventory"
        subtitle={
          total === undefined
            ? "Your catalog"
            : `${total} product${total === 1 ? "" : "s"} in your catalog`
        }
        actions={
          // Stays an <a> with target="_blank": it leaves the app for a public
          // page, and the rail deliberately does not duplicate it.
          <a
            href={`/app/showcase/${Admin?.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-surface-line bg-surface-card px-4 py-2.5 text-sm font-semibold text-content transition-colors hover:border-surface-line-strong hover:bg-surface-card-hover sm:w-auto"
          >
            <Icon icon="solar:eye-linear" width={18} />
            View Public Showcase
            <Icon icon="mdi:open-in-new" width={14} className="opacity-50" />
          </a>
        }
      />

      {/* Control bar: status tabs (left) + search (right) */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <SegmentedControl
          items={tabs}
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Filter products by status"
          className="self-start"
        />

        <div className="w-full md:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or category…"
            leading={<Icon icon="solar:magnifer-linear" width={17} />}
            trailing={
              search ? (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="pointer-events-auto transition-colors hover:text-content"
                >
                  <Icon icon="lucide:x" width={14} />
                </button>
              ) : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
