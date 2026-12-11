"use client";

import { Modal } from "antd";
import { useTranslations } from "next-intl";
import type { ShowcaseProduct } from "../types";

interface ProductQRModalProps {
  product: ShowcaseProduct | null;
  onClose: () => void;
}

/** "Open on your phone" for someone browsing on a laptop. */
export function ProductQRModal({ product, onClose }: ProductQRModalProps) {
  const t = useTranslations("showcase.qr");
  return (
    <Modal open={!!product} onCancel={onClose} footer={null} centered width={340}>
      {product?.qr_code_url && (
        <div className="flex flex-col items-center pt-2 text-center">
          <div className="flex aspect-square w-full max-w-[220px] items-center justify-center rounded-card border border-surface-line bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- remote CDN image */}
            <img
              src={product.qr_code_url}
              alt={t("alt", { name: product.name })}
              className="size-full object-contain"
            />
          </div>
          <h3 className="mt-5 text-title font-bold text-content">{product.name}</h3>
          <p className="mt-1 text-sm text-content-muted">
            {t("hint")}
          </p>
        </div>
      )}
    </Modal>
  );
}
