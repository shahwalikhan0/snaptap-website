"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { SegmentedControl, type SegmentedItem } from "@/app/app/components/ui";

interface Props {
  selectedPage: string;
  onSelect: (page: string) => void;
}

const MENU_ITEMS: { id: string; icon: string }[] = [
  { id: "my-plan", icon: "mdi:file-certificate-outline" },
  { id: "change-plan", icon: "mdi:rocket-launch-outline" },
  { id: "billing-history", icon: "mdi:receipt-text-outline" },
];

/**
 * Section sub-navigation for the billing screen.
 *
 * This was a 320px left rail. Once the app grew its own rail in `AdminShell`
 * two rails sat side by side and neither read as primary, so it became a
 * horizontal pill row under the page title — which is where a *section's*
 * tabs belong. It is now the shared `SegmentedControl` primitive rather than a third
 * copy of the same markup.
 */
export default function SubscriptionComponent({ selectedPage, onSelect }: Props) {
  const t = useTranslations("billing.tabs");
  const items: SegmentedItem[] = MENU_ITEMS.map((m) => ({ ...m, label: t(m.id) }));
  return (
    <SegmentedControl
      items={items}
      value={selectedPage}
      onChange={onSelect}
      ariaLabel={t("aria")}
    />
  );
}
