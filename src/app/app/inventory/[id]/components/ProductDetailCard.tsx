"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Dropdown } from "antd";
import { Icon } from "@iconify/react";

import { Badge, Button, Card, Skeleton } from "@/app/app/components/ui";
import { cn } from "@/app/utils/cn";
import { formatPrice } from "@/app/utils/currency";
import type { Product } from "../../types";
import { isModelReady } from "../../utils";

interface ProductDetailCardProps {
  product: Product;
  onEdit: () => void;
  onViewQR: () => void;
  onDownloadQR: () => void;
  onCopyUrl: () => void;
  onDelete: () => void;
  deleting: boolean;
}


const formatDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

/**
 * A titled block of the page. Anything that acts on the whole block sits in
 * its header, not at the bottom of its body.
 */
function Section({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card padding="none" className={cn("overflow-hidden", className)}>
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <h2 className="text-sm font-semibold text-content">{title}</h2>
        {action}
      </div>
      <div className="p-5 pt-3">{children}</div>
    </Card>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-sm text-content-muted">{label}</dt>
      <dd className="min-w-0 truncate text-right text-sm font-medium text-content">
        {children}
      </dd>
    </div>
  );
}

const linkButton =
  "inline-flex items-center gap-1 text-sm font-semibold text-brand-text hover:underline";

/**
 * One product, laid out the way current commerce admins do it (Shopify's
 * details template is the reference): what defines the product — its picture
 * and its description — in a wide main column, and what describes or acts on
 * it — price, status, facts, sharing — in a sidebar. A breadcrumb leads back
 * to the list, and the page's actions sit beside its title.
 *
 * It replaces one card that split a grey image box from a key/value list,
 * with the QR code and the AR link hidden behind buttons and a menu.
 */
export function ProductDetailCard({
  product,
  onEdit,
  onViewQR,
  onDownloadQR,
  onCopyUrl,
  onDelete,
  deleting,
}: ProductDetailCardProps) {
  // Both are kept per URL, not as booleans: replacing the photo gives a new
  // URL, which starts loading afresh. A plain `failed` flag would stay true
  // after a broken image was replaced and hide the new one.
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const arReady = isModelReady(product.model_url);
  const imageUrl = product.image_url || null;
  const hasImage = !!imageUrl && failedUrl !== imageUrl;
  const imageLoaded = hasImage && loadedUrl === imageUrl;

  return (
    <div>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex min-w-0 items-center gap-1.5 text-sm">
        <Link
          href="/app/inventory"
          className="font-medium text-content-muted transition-colors hover:text-brand-text"
        >
          Inventory
        </Link>
        <Icon icon="solar:alt-arrow-right-linear" width={14} className="shrink-0 text-content-disabled" />
        <span aria-current="page" className="truncate text-content-subtle">
          {product.name}
        </span>
      </nav>

      {/* Title row */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-3">
            <h1 className="truncate text-heading font-bold text-content">{product.name}</h1>
            <Badge tone={product.is_active ? "success" : "neutral"} className="shrink-0">
              {product.is_active ? "Live" : "Inactive"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-content-muted">
            {product.category}
            {product.created_at && <> · Added {formatDate(product.created_at)}</>}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {arReady && (
            <a
              href={product.model_url ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-surface-line-strong px-4 text-sm font-semibold text-content transition-colors hover:bg-surface-card-hover"
            >
              <Icon icon="solar:box-linear" width={17} />
              View in AR
            </a>
          )}
          <Button size="md" onClick={onEdit}>
            <Icon icon="solar:pen-linear" width={16} />
            Edit product
          </Button>
          <Dropdown
            trigger={["click"]}
            placement="bottomRight"
            menu={{
              items: [
                {
                  key: "copy",
                  label: "Copy AR link",
                  icon: <Icon icon="solar:link-linear" width={16} />,
                  onClick: onCopyUrl,
                },
                {
                  key: "qr",
                  label: "Show QR code",
                  icon: <Icon icon="solar:qr-code-linear" width={16} />,
                  onClick: onViewQR,
                },
                { type: "divider" },
                {
                  key: "delete",
                  label: deleting ? "Deleting…" : "Delete product",
                  icon: <Icon icon="solar:trash-bin-minimalistic-linear" width={16} />,
                  danger: true,
                  disabled: deleting,
                  onClick: onDelete,
                },
              ],
            }}
          >
            <button
              type="button"
              aria-label="More actions"
              className="flex size-10 items-center justify-center rounded-full border border-surface-line-strong text-content-muted transition-colors hover:bg-surface-card-hover hover:text-content"
            >
              <Icon icon="solar:menu-dots-bold" width={18} />
            </button>
          </Dropdown>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main column: what defines the product */}
        <div className="flex min-w-0 flex-col gap-6">
          <Section
            title="Media"
            action={
              <button type="button" onClick={onEdit} className={linkButton}>
                Replace
              </button>
            }
          >
            <div className="relative flex aspect-[4/3] max-h-[480px] w-full items-center justify-center overflow-hidden rounded-control bg-surface-inset">
              {hasImage ? (
                <>
                  {/* The page renders as soon as the product's data is in;
                      the photo downloads after. Until it arrives the box
                      pulses like the page skeleton, so a slow photo reads as
                      loading, not missing. The photo then fades in over it. */}
                  {!imageLoaded && <Skeleton className="absolute inset-0" />}
                  {/* eslint-disable-next-line @next/next/no-img-element -- CDN URLs, no loader configured */}
                  <img
                    key={imageUrl}
                    // A cached photo can finish before React attaches onLoad,
                    // so check `complete` as the element mounts.
                    ref={(el) => {
                      if (el?.complete && el.naturalWidth > 0) setLoadedUrl(imageUrl);
                    }}
                    src={imageUrl}
                    alt={product.name}
                    decoding="async"
                    onLoad={() => setLoadedUrl(imageUrl)}
                    onError={() => setFailedUrl(imageUrl)}
                    className={cn(
                      "relative size-full object-contain p-6 transition-opacity duration-200 motion-reduce:transition-none sm:p-10",
                      imageLoaded ? "opacity-100" : "opacity-0",
                    )}
                  />
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-content-disabled">
                  <Icon icon="solar:gallery-linear" width={44} />
                  <span className="text-sm text-content-subtle">No image yet</span>
                </div>
              )}
              {!arReady && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface-card/95 px-2.5 py-1 text-xs font-semibold text-content-muted shadow-card">
                  <span className="size-1.5 animate-pulse rounded-full bg-warning motion-reduce:animate-none" />
                  Preparing 3D model
                </span>
              )}
            </div>
          </Section>

          <Section
            title="Description"
            action={
              product.description ? (
                <button type="button" onClick={onEdit} className={linkButton}>
                  Edit
                </button>
              ) : undefined
            }
          >
            {product.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-content-muted">
                {product.description}
              </p>
            ) : (
              <div className="flex flex-col items-start gap-3 rounded-control border border-dashed border-surface-line-strong p-4">
                <p className="text-sm text-content-muted">
                  No description yet. A line or two on size and materials
                  helps shoppers decide before they open it in AR.
                </p>
                <Button size="sm" variant="secondary" onClick={onEdit}>
                  Add description
                </Button>
              </div>
            )}
          </Section>
        </div>

        {/* Sidebar: what describes it and acts on it */}
        <div className="flex min-w-0 flex-col gap-6">
          <Section title="Summary">
            <p className="text-2xl font-bold tabular-nums text-content">
              {formatPrice(product.price)}
            </p>
            <dl className="mt-2 divide-y divide-surface-line">
              <Fact label="Status">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      product.is_active ? "bg-success" : "bg-content-disabled",
                    )}
                  />
                  {product.is_active ? "Visible to customers" : "Hidden"}
                </span>
              </Fact>
              <Fact label="Category">{product.category || "—"}</Fact>
              <Fact label="Added">{formatDate(product.created_at)}</Fact>
              {typeof product.views === "number" && (
                <Fact label="AR views">{product.views.toLocaleString()}</Fact>
              )}
            </dl>
          </Section>

          <Section title="Share">
            {product.qr_code_url ? (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={onViewQR}
                  aria-label="Enlarge QR code"
                  // White in both themes: scanners need the contrast.
                  className="shrink-0 rounded-control border border-surface-line bg-white p-2 transition-shadow hover:shadow-card"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- CDN URL */}
                  <img src={product.qr_code_url} alt="" className="size-20" />
                </button>
                <div className="min-w-0">
                  <p className="text-sm text-content-muted">
                    Print it on a tag or packaging. A scan opens this product in AR.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    <button type="button" onClick={onDownloadQR} className={linkButton}>
                      <Icon icon="solar:download-minimalistic-linear" width={15} />
                      Download
                    </button>
                    <button type="button" onClick={onCopyUrl} className={linkButton}>
                      <Icon icon="solar:link-linear" width={15} />
                      Copy link
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-content-muted">
                The QR code and AR link appear here once the 3D model is ready.
              </p>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}

/** The page's loading shape, so nothing jumps when the product lands. */
export function ProductDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading product">
      <Skeleton className="mb-4 h-4 w-40" />
      <Skeleton className="h-9 w-72" />
      <Skeleton className="mt-2 mb-6 h-4 w-48" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          <Skeleton className="aspect-[4/3] w-full rounded-card" />
          <Skeleton className="h-32 w-full rounded-card" />
        </div>
        <div className="flex flex-col gap-6">
          <Skeleton className="h-56 w-full rounded-card" />
          <Skeleton className="h-36 w-full rounded-card" />
        </div>
      </div>
    </div>
  );
}
