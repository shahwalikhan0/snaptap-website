"use client";

import type { ReactNode } from "react";
import { Modal } from "antd";
import { Icon } from "@iconify/react";
import { formatPrice, formatRate } from "@/app/utils/currency";

interface PlanDetailsModalProps {
  open: boolean;
  onClose: () => void;
  name: string;
  /** Monthly price, already quoted. */
  price: number;
  perViewRate?: number | string | null;
  features: string[];
  /** The same action the card offers, so deciding here needs no round trip. */
  action?: ReactNode;
}

/**
 * Everything a plan includes. The card shows the three facts that decide a
 * plan; this holds the rest, so a nine-item list doesn't set the height of
 * every card in the row.
 */
export function PlanDetailsModal({
  open,
  onClose,
  name,
  price,
  perViewRate,
  features,
  action,
}: PlanDetailsModalProps) {
  return (
    <Modal open={open} onCancel={onClose} footer={null} centered width={420}>
      <div className="pt-1">
        <h3 className="text-title font-bold text-content">{name}</h3>
        <p className="mt-1 text-sm text-content-muted">
          {formatPrice(price)}/mo
          {perViewRate != null && <> · then {formatRate(perViewRate)} per model view</>}
        </p>

        <ul className="mt-5 space-y-2.5">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm text-content">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-subtle text-success-text">
                <Icon icon="solar:check-read-linear" width={13} />
              </span>
              {f}
            </li>
          ))}
        </ul>

        {action && <div className="mt-6">{action}</div>}
      </div>
    </Modal>
  );
}
