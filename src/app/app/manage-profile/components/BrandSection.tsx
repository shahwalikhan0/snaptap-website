"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";

import { Button, Input, Select } from "@/app/app/components/ui";
import { CountrySelect } from "@/app/app/components/CountrySelect";
import { CATEGORIES } from "@/app/constants/categories";
import { useCountries, useCurrencies } from "@/app/hooks/useCountries";
import { useMoney } from "@/app/hooks/useMoney";
import { useFormat } from "@/app/hooks/useFormat";
import { SettingsCard } from "./SettingsCard";
import type { BillingCurrencyInfo, BrandDraft } from "../types";

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));

const phoneOk = (v: string) => /^\+?\d{10,14}$/.test(v.replace(/[\s-]/g, ""));

type SaveResult = { field: string; error: string } | void | undefined;

interface BrandSectionProps {
  /** `null` while the brand's details are still loading. */
  initial: BrandDraft | null;
  /** Read-only; follows the country. `null` while loading. */
  billing: BillingCurrencyInfo | null;
  saving: boolean;
  /** Resolves to a field error when the server rejects one field. */
  onSave: (draft: BrandDraft) => Promise<SaveResult> | SaveResult;
}

const EMPTY: BrandDraft = {
  website_url: "",
  category: "",
  phone: "",
  country: "",
  location: "",
  product_currency: "USD",
};

/**
 * Two currencies, deliberately separate (CURRENCY_AND_LANGUAGE_PLAN.md):
 *
 * - **Billing currency** — what SnapTap charges. It follows the country and
 *   is never picked, so nobody can choose the cheapest one. Shown read-only.
 *   A country change after the first payment switches it at the next renewal.
 * - **Product currency** — the label on the brand's own product prices. Any
 *   enabled currency, changes at once, and never converts: 120 stays 120.
 */
export function BrandSection({ initial, billing, saving, onSave }: BrandSectionProps) {
  const money = useMoney();
  const fmt = useFormat();
  const t = useTranslations("profile");
  const { byCode } = useCountries();
  const { currencies, error: currenciesError } = useCurrencies();
  const [draft, setDraft] = useState<BrandDraft>(initial ?? EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<keyof BrandDraft, string>>>({});

  useEffect(() => {
    if (initial) {
      setDraft(initial);
      setSubmitted(false);
      setServerErrors({});
    }
  }, [initial]);

  const original = initial ?? EMPTY;
  const dirty = (Object.keys(draft) as (keyof BrandDraft)[]).some((k) => draft[k] !== original[k]);
  const set = (k: keyof BrandDraft, v: string) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setServerErrors((e) => ({ ...e, [k]: undefined }));
  };

  const currencyOptions = useMemo(() => {
    const list = (currencies ?? []).map((c) => ({
      value: c.code,
      label: `${money.name(c.code)} (${c.code})`,
    }));
    // Keep the brand's current value visible even if it has been disabled.
    if (draft.product_currency && !list.some((o) => o.value === draft.product_currency)) {
      list.unshift({ value: draft.product_currency, label: draft.product_currency });
    }
    return list;
  }, [currencies, draft.product_currency, money]);

  const errors = {
    phone: !draft.phone.trim()
      ? t("brand.errors.phoneRequired")
      : phoneOk(draft.phone)
        ? undefined
        : t("brand.errors.phoneFormat"),
    country: draft.country ? undefined : t("brand.errors.country"),
    website_url:
      !draft.website_url || /^https?:\/\/\S+\.\S+/.test(draft.website_url)
        ? undefined
        : t("brand.errors.website"),
  };

  const save = async () => {
    setSubmitted(true);
    if (errors.phone || errors.country || errors.website_url || !dirty) return;
    const result = await onSave({
      ...draft,
      website_url: draft.website_url.trim(),
      location: draft.location.trim(),
    });
    if (result && "field" in result) {
      setServerErrors({ [result.field as keyof BrandDraft]: result.error });
    }
  };

  // What the country picked in the form would bill in.
  const countryChanged = draft.country !== original.country;
  const draftBillingCurrency = byCode(draft.country)?.currency ?? null;
  const currentBilling = billing?.billing_currency ?? null;
  const pending = billing?.next_billing_currency ?? null;

  let countryHint: React.ReactNode = null;
  if (countryChanged && draftBillingCurrency && draftBillingCurrency !== currentBilling) {
    countryHint = t("brand.billingChange", {
      currency: `${money.name(draftBillingCurrency)} (${draftBillingCurrency})`,
    });
  } else if (!countryChanged && pending) {
    const currency = `${money.name(pending)} (${pending})`;
    countryHint = billing?.next_billing_currency_from
      ? t("brand.billingSwitchOn", { currency, date: fmt.date(billing.next_billing_currency_from) })
      : t("brand.billingSwitchRenewal", { currency });
  } else if (currentBilling) {
    countryHint = t("brand.billedIn", {
      currency: `${money.name(currentBilling)} (${currentBilling})`,
    });
  }

  // After a country change, offer to label products in the new currency too —
  // an offer, never automatic, because the numbers don't change with it.
  const offerProductCurrency =
    countryChanged &&
    draftBillingCurrency &&
    draftBillingCurrency !== draft.product_currency &&
    currencies?.some((c) => c.code === draftBillingCurrency);

  return (
    <SettingsCard
      title={t("brand.title")}
      description={t("brand.description")}
      onSubmit={save}
      footerNote={dirty ? t("unsaved") : t("brand.footerNote")}
      footerAction={
        <>
          {dirty && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setDraft(original);
                setServerErrors({});
              }}
            >
              {t("discard")}
            </Button>
          )}
          <Button type="submit" size="sm" loading={saving} disabled={!dirty || !initial}>
            {t("brand.save")}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label={t("brand.website")}
            dir="ltr"
            type="url"
            inputMode="url"
            placeholder="https://yourbrand.com"
            value={draft.website_url}
            onChange={(e) => set("website_url", e.target.value)}
            leading={<Icon icon="solar:global-linear" width={17} />}
            error={submitted ? errors.website_url : undefined}
          />
        </div>
        <Select
          label={t("brand.category")}
          options={CATEGORY_OPTIONS}
          placeholder={t("brand.categoryPlaceholder")}
          value={draft.category}
          onChange={(e) => set("category", e.target.value)}
        />
        <Input
          label={t("brand.phone")}
          dir="ltr"
          required
          type="tel"
          autoComplete="tel"
          placeholder="+1 234 567 8900"
          value={draft.phone}
          onChange={(e) => set("phone", e.target.value)}
          leading={<Icon icon="solar:phone-linear" width={17} />}
          error={submitted ? errors.phone : undefined}
        />
        <CountrySelect
          label={t("brand.country")}
          required
          value={draft.country}
          onChange={(code) => set("country", code)}
          placeholder={t("brand.countryPlaceholder")}
          error={serverErrors.country ?? (submitted ? errors.country : undefined)}
          hint={countryHint}
        />
        <Input
          label={t("brand.headquarters")}
          placeholder={t("brand.headquartersPlaceholder")}
          autoComplete="address-level2"
          value={draft.location}
          onChange={(e) => set("location", e.target.value)}
          leading={<Icon icon="solar:map-point-linear" width={17} />}
        />
        <div className="sm:col-span-2">
          <Select
            label={t("brand.productCurrency")}
            options={currencyOptions}
            value={draft.product_currency}
            onChange={(e) => set("product_currency", e.target.value)}
            disabled={!currencies && !currenciesError}
            error={serverErrors.product_currency}
            hint={t("brand.productCurrencyHint", {
              example: money.price(120, draft.product_currency),
              n: fmt.number(120),
            })}
          />
          {offerProductCurrency && draftBillingCurrency && (
            <button
              type="button"
              onClick={() => set("product_currency", draftBillingCurrency)}
              className="mt-2 text-xs font-semibold text-brand-text underline-offset-2 hover:underline"
            >
              {t("brand.matchProductCurrency", { currency: draftBillingCurrency })}
            </button>
          )}
        </div>
      </div>
    </SettingsCard>
  );
}
