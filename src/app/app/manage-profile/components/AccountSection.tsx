"use client";

import { useState, type ReactNode } from "react";
import { Modal } from "antd";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { Button, Input } from "@/app/app/components/ui";
import { SettingsCard } from "./SettingsCard";

interface AccountSectionProps {
  deactivating: boolean;
  deleting: boolean;
  onDeactivate: () => Promise<boolean>;
  onDelete: (password: string) => Promise<boolean>;
}

/** Text for each lives in `profile.account.points.<key>`; <b> marks emphasis. */
const DEACTIVATE_POINTS: { icon: string; key: string }[] = [
  { icon: "solar:eye-closed-linear", key: "hidden" },
  { icon: "solar:card-linear", key: "billing" },
  { icon: "solar:login-2-linear", key: "reactivate" },
  { icon: "solar:trash-bin-minimalistic-linear", key: "deleted" },
];

const strong = (chunks: ReactNode) => <strong className="font-semibold text-content">{chunks}</strong>;

function DangerRow({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-sm font-semibold text-content">{title}</h3>
        <p className="mt-0.5 text-sm text-content-muted">{description}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
}

/**
 * The account's lifecycle — pausing and deleting it — in its own tab, behind
 * a red-bordered card, as GitHub and Vercel do. It used to sit under the
 * brand form, one scroll away from "Update Brand Profile".
 */
export function AccountSection({
  deactivating,
  deleting,
  onDeactivate,
  onDelete,
}: AccountSectionProps) {
  const [confirm, setConfirm] = useState<"deactivate" | "delete" | null>(null);
  const [password, setPassword] = useState("");
  const t = useTranslations("profile.account");

  const close = () => {
    setConfirm(null);
    setPassword("");
  };

  return (
    <>
      <SettingsCard
        title={t("title")}
        description={t("description")}
        tone="danger"
      >
        <div className="divide-y divide-surface-line">
          <DangerRow
            title={t("deactivateTitle")}
            description={t("deactivateBody")}
            action={
              <Button variant="secondary" size="sm" onClick={() => setConfirm("deactivate")}>
                {t("deactivate")}
              </Button>
            }
          />
          <DangerRow
            title={t("deleteTitle")}
            description={t("deleteBody")}
            action={
              <Button variant="danger" size="sm" onClick={() => setConfirm("delete")}>
                {t("deleteTitle")}
              </Button>
            }
          />
        </div>
      </SettingsCard>

      <Modal open={confirm === "deactivate"} onCancel={close} footer={null} centered width={460}>
        <div className="pt-1">
          <span className="flex size-10 items-center justify-center rounded-full bg-warning-subtle text-warning-text">
            <Icon icon="solar:pause-circle-linear" width={22} />
          </span>
          <h3 className="mt-4 text-lg font-bold text-content">{t("deactivateConfirmTitle")}</h3>
          {/* The text sits in one <span> per row: as direct children of the
              flex <li>, a <strong> would become its own column. */}
          <ul className="mt-3 space-y-2 text-sm text-content-muted">
            {DEACTIVATE_POINTS.map(({ icon, key }) => (
              <li key={icon} className="flex gap-2">
                <Icon icon={icon} width={16} className="mt-0.5 shrink-0" />
                <span>{t.rich(`points.${key}`, { b: strong })}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" size="md" onClick={close}>
              {t("cancel")}
            </Button>
            <Button
              size="md"
              loading={deactivating}
              onClick={async () => {
                if (await onDeactivate()) close();
              }}
            >
              {t("deactivateTitle")}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={confirm === "delete"} onCancel={close} footer={null} centered width={460}>
        <form
          className="pt-1"
          onSubmit={async (e) => {
            e.preventDefault();
            if (password && (await onDelete(password))) close();
          }}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-danger-subtle text-danger-text">
            <Icon icon="solar:danger-triangle-linear" width={22} />
          </span>
          <h3 className="mt-4 text-lg font-bold text-content">{t("deleteConfirmTitle")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-content-muted">
            {t.rich("deleteConfirmBody", { b: strong })}
          </p>
          <div className="mt-5">
            <Input
              label={t("passwordConfirm")}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="md" onClick={close}>
              {t("cancel")}
            </Button>
            <Button type="submit" variant="danger" size="md" loading={deleting} disabled={!password}>
              {t("scheduleDeletion")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
