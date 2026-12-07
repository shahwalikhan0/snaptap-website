"use client";

import { useState, type ReactNode } from "react";
import { Modal } from "antd";
import { Icon } from "@iconify/react";

import { Button, Input } from "@/app/app/components/ui";
import { SettingsCard } from "./SettingsCard";

interface AccountSectionProps {
  deactivating: boolean;
  deleting: boolean;
  onDeactivate: () => Promise<boolean>;
  onDelete: (password: string) => Promise<boolean>;
}

const DEACTIVATE_POINTS: { icon: string; text: ReactNode }[] = [
  { icon: "solar:eye-closed-linear", text: "Your profile and products are hidden from everyone." },
  { icon: "solar:card-linear", text: "Your subscription is cancelled and you won't be billed." },
  {
    icon: "solar:login-2-linear",
    text: (
      <>
        Sign back in within <strong className="font-semibold text-content">6 months</strong> to
        reactivate.
      </>
    ),
  },
  {
    icon: "solar:trash-bin-minimalistic-linear",
    text: (
      <>
        After 6 months, your account and data are{" "}
        <strong className="font-semibold text-content">permanently deleted</strong>.
      </>
    ),
  },
];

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

  const close = () => {
    setConfirm(null);
    setPassword("");
  };

  return (
    <>
      <SettingsCard
        title="Danger zone"
        description="These change whether your products are visible, or remove your account. Read what each does before you confirm."
        tone="danger"
      >
        <div className="divide-y divide-surface-line">
          <DangerRow
            title="Deactivate account"
            description="Take a break. Your products are hidden and billing stops; sign back in within 6 months to pick up where you left off."
            action={
              <Button variant="secondary" size="sm" onClick={() => setConfirm("deactivate")}>
                Deactivate
              </Button>
            }
          />
          <DangerRow
            title="Delete account"
            description="Schedules your account, products and 3D models for permanent deletion in 30 days."
            action={
              <Button variant="danger" size="sm" onClick={() => setConfirm("delete")}>
                Delete account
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
          <h3 className="mt-4 text-lg font-bold text-content">Deactivate your account?</h3>
          {/* The text sits in one <span> per row: as direct children of the
              flex <li>, a <strong> would become its own column. */}
          <ul className="mt-3 space-y-2 text-sm text-content-muted">
            {DEACTIVATE_POINTS.map(({ icon, text }) => (
              <li key={icon} className="flex gap-2">
                <Icon icon={icon} width={16} className="mt-0.5 shrink-0" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" size="md" onClick={close}>
              Cancel
            </Button>
            <Button
              size="md"
              loading={deactivating}
              onClick={async () => {
                if (await onDeactivate()) close();
              }}
            >
              Deactivate account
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
          <h3 className="mt-4 text-lg font-bold text-content">Delete your account?</h3>
          <p className="mt-2 text-sm leading-relaxed text-content-muted">
            Your account is scheduled for deletion in{" "}
            <strong className="font-semibold text-content">30 days</strong>. After that your
            brand profile, 3D models, subscription and analytics are deleted for good and
            can&apos;t be recovered.
          </p>
          <div className="mt-5">
            <Input
              label="Enter your password to confirm"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="secondary" size="md" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" size="md" loading={deleting} disabled={!password}>
              Schedule deletion
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
