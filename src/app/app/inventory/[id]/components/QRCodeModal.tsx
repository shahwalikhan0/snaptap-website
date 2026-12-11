"use client";

import { Modal } from "antd";
import { Button } from "@/app/app/components/ui";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

interface QRCodeModalProps {
  visible: boolean;
  onCancel: () => void;
  onDownload: () => void;
  productName: string;
  qrCodeUrl: string | null | undefined;
}

export function QRCodeModal({
  visible,
  onCancel,
  onDownload,
  productName,
  qrCodeUrl,
}: QRCodeModalProps) {
  const t = useTranslations("inventory.qr");
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      title={
        <span className="text-lg font-bold text-content">{t("title")}</span>
      }
      centered
      footer={[
        <Button
          key="close"
          variant="secondary"
          size="md"
          onClick={onCancel}
          className="h-10 px-6"
        >
          {t("close")}
        </Button>,
        qrCodeUrl && (
          <Button
            key="download"
            size="md"
            onClick={onDownload}
            className="h-10 px-8"
          >
            {t("download")}
          </Button>
        ),
      ]}
      
    >
      {qrCodeUrl ? (
        <div className="flex flex-col items-center justify-center p-8 bg-surface-inset rounded-brand border border-surface-line mt-4">
          <div className="bg-white p-5 rounded-brand border border-surface-line mb-5">
            <img
              src={qrCodeUrl}
              alt={t("alt", { name: productName })}
              className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
            />
          </div>

          <h3 className="font-semibold text-content mb-1">{productName}</h3>
          <p className="text-sm text-content-muted text-center max-w-xs leading-relaxed">
            {t("scanHint")}
          </p>
        </div>
      ) : (
        <div className="p-12 text-center">
          <div className="w-14 h-14 bg-surface-inset rounded-brand flex items-center justify-center mx-auto mb-4">
            <Icon
              icon="solar:qr-code-linear"
              className="text-content-disabled"
              width={32}
            />
          </div>
          <p className="text-sm font-semibold text-content-muted">
            {t("noneTitle")}
          </p>
          <p className="text-sm text-content-subtle mt-1">
            {t("noneBody")}
          </p>
        </div>
      )}
    </Modal>
  );
}
