"use client";

import { useRouter } from "next/navigation";
import { Dropdown, type MenuProps } from "antd";
import { Icon } from "@iconify/react";
import { toast } from "@/app/utils/toast";

import { cn } from "@/app/utils/cn";
import type { Product } from "../types";
import { isModelReady } from "../utils";

interface ProductActionsProps {
  product: Product;
  /** Flips the product between Live and Inactive. */
  onToggleActive: (product: Product) => void;
  busy?: boolean;
  className?: string;
}

/**
 * A product's quick actions, behind one "⋯" button on its tile or row.
 *
 * Shopify's index pattern: the list stays scannable, and the actions a
 * seller reaches for most — opening the AR view, sharing its link, taking a
 * product off sale — are one click away without opening the product.
 * Deleting is deliberately not here: it needs a confirmation and belongs on
 * the product's own page.
 */
export function ProductActions({ product, onToggleActive, busy, className }: ProductActionsProps) {
  const router = useRouter();
  const arUrl = isModelReady(product.model_url) ? product.model_url : null;

  const items: MenuProps["items"] = [
    {
      key: "open",
      label: "Open product",
      icon: <Icon icon="solar:pen-linear" width={16} />,
      onClick: () => router.push(`/app/inventory/${product.id}`),
    },
    {
      key: "ar",
      label: arUrl ? "View in AR" : "3D model still processing",
      icon: <Icon icon="solar:box-linear" width={16} />,
      disabled: !arUrl,
      onClick: () => arUrl && window.open(arUrl, "_blank", "noopener,noreferrer"),
    },
    {
      key: "copy",
      label: "Copy AR link",
      icon: <Icon icon="solar:link-linear" width={16} />,
      disabled: !arUrl,
      onClick: () =>
        arUrl &&
        navigator.clipboard
          .writeText(arUrl)
          .then(() => toast.success("AR link copied."))
          .catch(() => toast.error("Couldn't copy the link.")),
    },
    { type: "divider" },
    {
      key: "toggle",
      label: product.is_active ? "Hide from customers" : "Make live",
      icon: (
        <Icon
          icon={product.is_active ? "solar:eye-closed-linear" : "solar:eye-linear"}
          width={16}
        />
      ),
      disabled: busy,
      onClick: () => onToggleActive(product),
    },
  ];

  return (
    <Dropdown trigger={["click"]} placement="bottomRight" menu={{ items }}>
      <button
        type="button"
        aria-label={`Actions for ${product.name}`}
        className={cn(
          "flex size-8 items-center justify-center rounded-full text-content-muted transition-colors",
          "hover:bg-surface-card-hover hover:text-content",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
          "[&.ant-dropdown-open]:bg-surface-card-hover [&.ant-dropdown-open]:text-content",
          className,
        )}
      >
        <Icon icon="solar:menu-dots-bold" width={18} />
      </button>
    </Dropdown>
  );
}
