"use client";

import { Dropdown } from "antd";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";

import type { AdminDataType } from "@/app/app/types/admin-data";
import {
  Input,
  PageHeader,
  SegmentedControl,
  type SegmentedItem,
} from "@/app/app/components/ui";
import type { SortKey, StatusFilter, ViewMode } from "../types";
import { SORT_OPTIONS } from "../utils";

interface InventoryHeaderProps {
  search: string;
  setSearch: (val: string) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (val: StatusFilter) => void;
  sort: SortKey;
  setSort: (val: SortKey) => void;
  view: ViewMode;
  setView: (val: ViewMode) => void;
  /** Server totals per tab; `null` until they arrive. */
  counts: Record<StatusFilter, number> | null;
  Admin: AdminDataType | null;
}

const STATUS_TABS: StatusFilter[] = ["all", "active", "inactive"];

const VIEW_ITEMS: { id: ViewMode; icon: string }[] = [
  { id: "grid", icon: "solar:widget-4-linear" },
  { id: "list", icon: "solar:list-linear" },
];

/**
 * Title, then one toolbar that holds everything that shapes the list below
 * it — Shopify's index layout: status tabs on the left; search, sort and the
 * grid/list switch on the right. Every control is 40px tall so the bar reads
 * as one row.
 */
export function InventoryHeader({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  sort,
  setSort,
  view,
  setView,
  counts,
  Admin,
}: InventoryHeaderProps) {
  // Counts live on the tabs rather than in a separate stat strip — three
  // numbers do not earn three cards, and on the tab they label the thing
  // they count.
  const t = useTranslations("inventory");
  const fmt = useFormat();
  const tabs: SegmentedItem<StatusFilter>[] = STATUS_TABS.map((id) => ({
    id,
    label: t(`tabs.${id}`),
    count: counts?.[id],
  }));
  const viewItems: SegmentedItem<ViewMode>[] = VIEW_ITEMS.map((v) => ({
    ...v,
    ariaLabel: t(`header.view_${v.id}`),
  }));
  const total = counts?.all;
  const sortLabel = t(`sort.${sort}`);

  return (
    <div className="mb-6">
      <PageHeader
        title={t("title")}
        subtitle={
          total === undefined
            ? t("header.catalog")
            : t("header.catalogCount", { count: total, n: fmt.number(total) })
        }
        actions={
          // Stays an <a> with target="_blank": it leaves the app for a public
          // page, and the rail deliberately does not duplicate it.
          <a
            href={`/app/showcase/${Admin?.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-surface-line-strong bg-surface-card px-4 text-sm font-semibold text-content transition-colors hover:bg-surface-card-hover sm:w-auto"
          >
            <Icon icon="solar:eye-linear" width={18} />
            {t("header.viewShowcase")}
            <Icon icon="mdi:open-in-new" width={14} className="opacity-50 rtl:-scale-x-100" />
          </a>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SegmentedControl
          items={tabs}
          value={statusFilter}
          onChange={setStatusFilter}
          ariaLabel={t("header.filterStatus")}
          className="self-start"
        />

        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 lg:w-72 lg:flex-none">
            <Input
              type="search"
              aria-label={t("header.search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("header.searchPlaceholder")}
              leading={<Icon icon="solar:magnifer-linear" width={17} />}
              trailing={
                search ? (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label={t("header.clearSearch")}
                    className="pointer-events-auto flex size-6 items-center justify-center rounded-full transition-colors hover:bg-surface-card-hover hover:text-content"
                  >
                    <Icon icon="lucide:x" width={14} />
                  </button>
                ) : undefined
              }
              // The native clear "x" would sit beside ours.
              className="[&::-webkit-search-cancel-button]:appearance-none"
            />
          </div>

          <Dropdown
            trigger={["click"]}
            placement="bottomRight"
            menu={{
              selectable: true,
              selectedKeys: [sort],
              items: [
                {
                  type: "group",
                  label: t("header.sortBy"),
                  children: SORT_OPTIONS.map((key) => ({ key, label: t(`sort.${key}`) })),
                },
              ],
              onClick: ({ key }) => setSort(key as SortKey),
            }}
          >
            <button
              type="button"
              aria-label={t("header.sortAria", { sort: sortLabel })}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-surface-line-strong bg-surface-card px-3 text-sm font-medium text-content transition-colors hover:bg-surface-card-hover [&.ant-dropdown-open]:bg-surface-card-hover sm:px-4"
            >
              <Icon icon="solar:sort-vertical-linear" width={17} className="text-content-muted" />
              <span className="hidden sm:inline">{sortLabel}</span>
            </button>
          </Dropdown>

          <SegmentedControl
            items={viewItems}
            value={view}
            onChange={setView}
            kind="options"
            ariaLabel={t("header.layout")}
            className="shrink-0"
          />
        </div>
      </div>
    </div>
  );
}
