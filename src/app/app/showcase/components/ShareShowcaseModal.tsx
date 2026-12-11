"use client";

import { useEffect, useState } from "react";
import { Modal } from "antd";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { Button, Skeleton } from "@/app/app/components/ui";
import { cn } from "@/app/utils/cn";

interface ShareShowcaseModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  brandName: string;
}

/**
 * Share sheet: a QR to print or put on a counter, the link to paste, and the
 * OS share sheet where the browser has one (every phone does).
 *
 * The QR is generated on open rather than up front — the generator is a
 * dynamic import, and most visitors never press Share.
 */
export function ShareShowcaseModal({
  open,
  onClose,
  url,
  brandName,
}: ShareShowcaseModalProps) {
  const t = useTranslations("showcase.share");
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  useEffect(() => {
    if (!open || qr) return;
    let cancelled = false;
    import("@/app/utils/generateQRCode")
      .then(({ generateBrandQRCode }) => generateBrandQRCode(url))
      .then((dataUrl) => !cancelled && setQr(dataUrl))
      .catch((err: unknown) => console.error("Failed to generate brand QR:", err));
    return () => {
      cancelled = true;
    };
  }, [open, qr, url]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard can be refused (insecure context, permissions); the link is
      // still visible and selectable in the field above.
    }
  };

  const nativeShare = () => {
    navigator
      .share({ title: t("nativeTitle", { brand: brandName }), url })
      .catch(() => {
        /* dismissed */
      });
  };

  return (
    <Modal open={open} onCancel={onClose} footer={null} centered width={380}>
      <div className="flex flex-col items-center pt-2 text-center">
        <h3 className="text-title font-bold text-content">{t("title")}</h3>
        <p className="mt-1 text-sm text-content-muted">{t("body", { brand: brandName })}</p>

        {/* The code stays on white in both themes: a scanner needs the
            contrast, and an inverted QR fails on many phone cameras. */}
        <div className="mt-6 flex aspect-square w-full max-w-[220px] items-center justify-center rounded-card border border-surface-line bg-white p-3">
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element -- data URL
            <img src={qr} alt={t("qrAlt", { brand: brandName })} className="size-full object-contain" />
          ) : (
            <Skeleton className="size-full" />
          )}
        </div>

        <div className="mt-6 flex w-full items-center gap-2 rounded-full border border-surface-line bg-surface-inset py-1 ps-4 pe-1">
          <span dir="ltr" className="min-w-0 flex-1 truncate text-start text-sm text-content-muted">
            {url.replace(/^https?:\/\//, "")}
          </span>
          <Button size="sm" variant={copied ? "secondary" : "primary"} onClick={copyLink}>
            <Icon icon={copied ? "solar:check-circle-bold" : "solar:copy-linear"} width={16} />
            {copied ? t("copied") : t("copy")}
          </Button>
        </div>

        <div
          className={cn(
            "mt-3 grid w-full grid-cols-1 gap-2",
            canNativeShare && "sm:grid-cols-2",
          )}
        >
          <a
            href={qr ?? undefined}
            download={`${brandName || "SnapTap"} showcase QR.png`}
            aria-disabled={!qr}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-surface-line-strong text-sm font-semibold text-content transition-colors hover:bg-surface-card-hover aria-disabled:pointer-events-none aria-disabled:opacity-50"
          >
            <Icon icon="solar:download-minimalistic-linear" width={17} />
            {t("download")}
          </a>
          {canNativeShare && (
            <Button variant="secondary" size="md" onClick={nativeShare}>
              <Icon icon="solar:share-linear" width={17} />
              {t("more")}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
