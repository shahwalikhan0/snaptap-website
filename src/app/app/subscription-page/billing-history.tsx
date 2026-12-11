"use client";

import { useEffect, useState } from "react";
import { Table, Tag, Tooltip } from "antd";
import { Button } from "@/app/app/components/ui";
import dayjs from "dayjs";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { toast } from "@/app/utils/toast";
import api from "@/app/utils/api";
import { ENDPOINTS } from "@/app/utils/endpoints";
import { Icon } from "@iconify/react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { fetchInvoices, InvoiceRecord } from "./services/paymentApi";
import { PaymentMethodCard } from "./components/PaymentMethodCard";
import { BASE_CURRENCY, formatCurrency } from "@/app/utils/currency";
import { useMoney } from "@/app/hooks/useMoney";
import { useFormat } from "@/app/hooks/useFormat";
import { useTranslations } from "next-intl";

interface BillingEstimate {
  month: string;
  total_views: number;
  hits_amount: number;
  subscribed_package_amount: number;
  total_amount: number;
  /** The brand's current billing currency. */
  currency?: string;
  is_estimate?: boolean;
}

/** English labels for the PDF (jsPDF has no Arabic glyphs); the screen reads `billing.history.status`. */
const STATUS_TAG: Record<
  InvoiceRecord["status"],
  { color: string; label: string; hint: string }
> = {
  paid: { color: "success", label: "Paid", hint: "Charged successfully" },
  pending: { color: "processing", label: "Pending", hint: "Charge in progress" },
  failed: {
    color: "warning",
    label: "Retrying",
    hint: "Charge failed — we will retry automatically",
  },
  delinquent: {
    color: "error",
    label: "Overdue",
    hint: "Payment could not be collected — update your card",
  },
  void: { color: "default", label: "Void", hint: "Cancelled invoice" },
};

export default function BillingHistory() {
  const { Brand } = useAdmin();
  const money = useMoney();
  const fmt = useFormat();
  const t = useTranslations("billing.history");
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [currentUsage, setCurrentUsage] = useState<BillingEstimate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!Brand?.brand_id) return;
    const load = async (brandId: number) => {
      setLoading(true);
      try {
        const [invoiceData, currentRes] = await Promise.all([
          fetchInvoices(brandId),
          api.get(ENDPOINTS.BILLING_CURRENT(brandId)),
        ]);
        setInvoices(invoiceData);
        setCurrentUsage(currentRes.data || null);
      } catch (error) {
        console.error("Error fetching billing data:", error);
        toast.error(t("loadFailed"));
      } finally {
        setLoading(false);
      }
    };
    load(Brand.brand_id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t is stable per language
  }, [Brand?.brand_id]);

  const generateInvoicePDF = (record: InvoiceRecord) => {
    if (!Brand) return;
    const doc = new jsPDF();
    const invoiceNumber = `INV-${dayjs(record.month).format("YYYYMM")}-${Brand.brand_id}`;

    doc.setFontSize(22);
    doc.setTextColor(0, 124, 174);
    doc.text("SnapTap", 20, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("Invoice / Receipt", 20, 28);

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text("Billed To:", 20, 45);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Brand: ${Brand.brand_name || "SnapTap User"}`, 20, 52);
    doc.text(`Account ID: ${Brand.brand_id}`, 20, 58);

    doc.setTextColor(0);
    doc.text("Invoice Details:", 120, 45);
    doc.setTextColor(100);
    doc.text(`Invoice No: ${invoiceNumber}`, 120, 52);
    doc.text(`Month: ${dayjs(record.month).format("MMMM YYYY")}`, 120, 58);
    doc.text(`Status: ${STATUS_TAG[record.status].label}`, 120, 64);
    if (record.paid_at) {
      doc.text(`Paid: ${dayjs(record.paid_at).format("MMM D, YYYY")}`, 120, 70);
    }
    // Each invoice is in ONE currency — the one it was charged in — and the
    // document says which: "$" alone could be read as any dollar, and
    // Safepay's merchant checklist requires the currency to be stated.
    // Formatted in en-US on purpose: jsPDF's built-in fonts have no Arabic
    // glyphs, so the PDF stays English whatever the site language.
    const cur = record.currency ?? BASE_CURRENCY;
    doc.text(`Currency: ${cur}`, 120, record.paid_at ? 76 : 70);

    autoTable(doc, {
      startY: 85,
      head: [["Description", `Amount (${cur})`]],
      body: [
        ["Base Plan Subscription", formatCurrency(record.base_amount, cur)],
        [
          `Generated Model Views (${Number(record.total_views).toLocaleString("en-US")})`,
          formatCurrency(record.usage_amount, cur),
        ],
      ],
      foot: [["Total", formatCurrency(record.total_amount, cur)]],
      theme: "grid",
      headStyles: { fillColor: [0, 124, 174] },
      footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0] },
    });

    const finalY =
      (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
        .finalY || 130;
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("Thank you for using SnapTap!", 20, finalY + 20);
    if (record.status === "failed" || record.status === "delinquent") {
      doc.setTextColor(200, 0, 0);
      doc.text(
        "Payment could not be collected. Please update your card on the website.",
        20,
        finalY + 26,
      );
    }

    doc.save(`${invoiceNumber}.pdf`);
  };

  const columns = [
    {
      title: t("col.period"),
      dataIndex: "period_start",
      key: "period_start",
      render: (_: string, record: InvoiceRecord) => {
        // Prepaid invoices cover a period that need not line up with a
        // calendar month, and two can share one month (a mid-period upgrade
        // plus that period's subscription), so the month alone is ambiguous.
        const start = record.period_start || record.month;
        const end = record.period_end;
        return (
          <div>
            <span className="font-semibold">
              {end
                ? `${fmt.dayMonth(start)} – ${fmt.date(end)}`
                : fmt.monthYear(start)}
            </span>
            {record.kind === "upgrade_proration" && (
              <div className="text-xs text-content-subtle">{t("planUpgrade")}</div>
            )}
            {record.kind === "usage" && (
              <div className="text-xs text-content-subtle">{t("usageOnly")}</div>
            )}
          </div>
        );
      },
    },
    {
      title: t("col.views"),
      dataIndex: "total_views",
      key: "total_views",
      render: (views: number, record: InvoiceRecord) => (
        <div>
          <span>{fmt.number(views)}</span>
          {typeof record.included_views === "number" && record.included_views > 0 && (
            <div className="text-xs text-content-subtle">
              {Number(record.billable_views ?? 0) > 0
                ? t("billed", { n: fmt.number(record.billable_views) })
                : t("withinAllowance")}
            </div>
          )}
        </div>
      ),
    },
    {
      // No currency in the headers: invoices before and after a country
      // change are in different currencies, so each row formats with its own.
      title: t("col.base"),
      dataIndex: "base_amount",
      key: "base_amount",
      render: (amount: string, record: InvoiceRecord) => money.currency(amount, record.currency),
    },
    {
      title: t("col.usage"),
      dataIndex: "usage_amount",
      key: "usage_amount",
      render: (amount: string, record: InvoiceRecord) => money.currency(amount, record.currency),
    },
    {
      title: t("col.total"),
      dataIndex: "total_amount",
      key: "total_amount",
      render: (amount: string, record: InvoiceRecord) => (
        <span className="font-semibold text-content">
          {money.currency(amount, record.currency)}
        </span>
      ),
    },
    {
      title: t("col.status"),
      key: "status",
      render: (_: unknown, record: InvoiceRecord) => {
        const status = STATUS_TAG[record.status] ? record.status : "pending";
        const tag = STATUS_TAG[status];
        return (
          <Tooltip title={t(`status.${status}.hint`)}>
            <Tag
              color={tag.color}
              className="rounded-full px-3 m-0 border-none font-bold"
            >
              {t(`status.${status}.label`)}
            </Tag>
          </Tooltip>
        );
      },
    },
    {
      title: t("col.paidOn"),
      dataIndex: "paid_at",
      key: "paid_at",
      render: (date: string | null) => (
        <span className="whitespace-nowrap">
          {date ? fmt.date(date) : "—"}
        </span>
      ),
    },
    {
      title: t("col.action"),
      key: "action",
      render: (_: unknown, record: InvoiceRecord) => (
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 px-2 hover:bg-surface-inset"
          onClick={() => generateInvoicePDF(record)}
        >
          <Icon icon="mdi:download" width={18} />
          PDF
        </Button>
      ),
    },
  ];

  if (!Brand) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-title font-semibold text-content">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm text-content-muted">
          {Brand.period_end
            ? t("subtitleNext", { date: fmt.date(Brand.period_end) })
            : t("subtitle")}
        </p>
      </div>

      <PaymentMethodCard />

      {currentUsage && (
        <div className="bg-surface-inset rounded-brand border border-surface-line p-6 flex flex-col md:flex-row gap-6 md:items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Icon
                icon="mdi:chart-timeline-variant-shimmer"
                className="text-brand-text"
                width={20}
              />
              <h3 className="font-semibold text-content">{t("estimateTitle")}</h3>
            </div>
            <p className="text-sm text-content-muted">
              {t("estimateBody", { month: fmt.monthYear(currentUsage.month) })}
            </p>
          </div>
          <div className="flex gap-8">
            <div>
              <p className="text-sm text-content-muted mb-1">{t("totalViews")}</p>
              <p className="text-2xl font-bold text-content tabular-nums">
                {fmt.number(currentUsage.total_views)}
              </p>
            </div>
            <div>
              <p className="text-sm text-content-muted mb-1">
                {t("estimatedAmount")}
              </p>
              <p className="text-2xl font-bold text-brand-text tabular-nums">
                {money.currency(currentUsage.total_amount, currentUsage.currency)}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-surface-card rounded-card border border-surface-line shadow-card overflow-hidden">
        <Table
          dataSource={invoices}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={false}
          className="[&_.ant-table-thead>tr>th]:!bg-surface-inset [&_.ant-table-thead>tr>th]:!text-content-muted [&_.ant-table-thead>tr>th]:!font-bold [&_.ant-table-thead>tr>th]:!border-b-surface-line [&_.ant-table-tbody>tr>td]:!border-b-surface-line"
        />
      </div>
    </div>
  );
}
