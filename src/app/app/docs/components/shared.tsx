"use client";

import { Icon } from "@iconify/react";
import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useFormat } from "@/app/hooks/useFormat";

/** Rich-text tags the docs messages use: <b>bold</b> and <code>code</code>. */
export const richTags = {
  b: (c: ReactNode) => <strong>{c}</strong>,
  code: (c: ReactNode) => <code className="rounded bg-surface-inset px-1 text-xs">{c}</code>,
};

export function SectionHeading({
  children,
  id,
}: {
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <h2
      id={id}
      className="text-2xl sm:text-3xl font-extrabold text-content mb-4 scroll-mt-28"
    >
      {children}
    </h2>
  );
}

export function SubHeading({
  children,
  id,
}: {
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <h3
      id={id}
      className="text-lg sm:text-xl font-bold text-brand-text mb-3 mt-10 scroll-mt-28 flex items-center gap-2"
    >
      <span className="w-1 h-5 bg-brand rounded-brand inline-block" />
      {children}
    </h3>
  );
}

export function InfoBox({
  type,
  children,
}: {
  type: "tip" | "warning" | "info";
  children: React.ReactNode;
}) {
  const t = useTranslations("docs.shared");
  const styles = {
    tip: {
      bg: "bg-green-50 border-green-200",
      text: "text-green-800",
      icon: "mdi:lightbulb-on-outline",
      iconColor: "text-green-600",
      label: t("tip"),
    },
    warning: {
      bg: "bg-amber-50 border-amber-200",
      text: "text-amber-900",
      icon: "mdi:alert-circle-outline",
      iconColor: "text-amber-500",
      label: t("note"),
    },
    info: {
      bg: "bg-brand-subtle border-brand-line",
      text: "text-content",
      icon: "mdi:information-outline",
      iconColor: "text-brand-text",
      label: t("info"),
    },
  }[type];

  return (
    <div
      className={`${styles.bg} border rounded-brand p-4 flex gap-3 my-4 text-sm`}
    >
      <Icon
        icon={styles.icon}
        className={`${styles.iconColor} shrink-0 mt-0.5`}
        width={18}
      />
      <div className={styles.text}>
        <strong className="font-bold me-1">{styles.label}:</strong>
        {children}
      </div>
    </div>
  );
}

export function StepList({ steps }: { steps: { title: string; desc: string }[] }) {
  const fmt = useFormat();
  return (
    <ol className="space-y-4 my-4">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-4">
          <span className="w-7 h-7 rounded-brand bg-brand text-content-on-brand text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
            {fmt.number(i + 1)}
          </span>
          <div>
            <p className="font-bold text-content text-sm">{s.title}</p>
            <p className="text-content-muted text-sm leading-relaxed">{s.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 my-3">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-content-muted">
          <Icon
            icon="mdi:check-circle"
            className="text-brand-text mt-0.5 shrink-0"
            width={16}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function Divider() {
  return <hr className="my-10 border-surface-line" />;
}

export function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-surface-line rounded-brand overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-start px-5 py-4 flex items-center justify-between gap-4 hover:bg-surface-card-hover transition-colors"
      >
        <span className="font-semibold text-content text-sm">{q}</span>
        <Icon
          icon={open ? "mdi:chevron-up" : "mdi:chevron-down"}
          className={`shrink-0 transition-transform ${open ? "text-brand-text" : "text-content-subtle"}`}
          width={18}
        />
      </button>
      {open && (
        <div className="px-5 pb-4 text-content-muted text-sm leading-relaxed border-t border-surface-line pt-3">
          {a}
        </div>
      )}
    </div>
  );
}
