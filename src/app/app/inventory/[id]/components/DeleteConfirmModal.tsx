"use client";

import { Modal } from "antd";
import { useTranslations } from "next-intl";

interface DeleteConfirmModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  deleting: boolean;
}

export function DeleteConfirmModal({
  visible,
  onCancel,
  onConfirm,
  deleting,
}: DeleteConfirmModalProps) {
  const t = useTranslations("inventory.delete");
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      onOk={onConfirm}
      okText={t("confirm")}
      cancelText={t("cancel")}
      okButtonProps={{ danger: true, loading: deleting }}
      title={
        <span className="text-lg font-bold text-content">
          {t("title")}
        </span>
      }
      centered
    >
      {/* The <ul> used to sit inside the <p>, which is invalid HTML — the
          browser closes the <p> early and React can hydrate it differently
          than it rendered on the server. */}
      <p className="text-sm text-content-muted leading-relaxed">
        {t("intro")}
      </p>
      <ul className="mt-3 space-y-1.5 text-sm text-content-muted">
        <li className="flex gap-2">
          <span className="text-content-disabled">&bull;</span>
          {t("files")}
        </li>
        <li className="flex gap-2">
          <span className="text-content-disabled">&bull;</span>
          {t("analytics")}
        </li>
        <li className="flex gap-2">
          <span className="text-content-disabled">&bull;</span>
          {t("feedback")}
        </li>
      </ul>
    </Modal>
  );
}
