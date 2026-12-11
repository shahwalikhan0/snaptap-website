"use client";

import { Icon } from "@iconify/react";
import { useTranslations } from "next-intl";
import { CountrySelect } from "@/app/app/components/CountrySelect";
import { useMoney } from "@/app/hooks/useMoney";

interface PricesForProps {
  country: string | null;
  onChange: (code: string) => void;
  /** The currency the plans on screen are priced in, as the API sent it. */
  currency?: string | null;
  /** Signed in: prices are the brand's own, so there is nothing to pick. */
  signedIn?: boolean;
}

/**
 * "Prices for [Saudi Arabia ▾] · Saudi riyal (SAR)".
 *
 * Visitors are shown prices for the country their IP suggests; a wrong guess
 * (VPN, travel) is corrected by picking a country — the same thing that
 * decides the currency at signup — never by picking a currency, which would
 * let anyone choose the cheapest one. A signed-in brand always sees its own
 * billing currency, so the picker is replaced by a note.
 */
export function PricesFor({ country, onChange, currency, signedIn }: PricesForProps) {
  const money = useMoney();
  const t = useTranslations("common.pricesFor");
  const currencyLabel = currency ? `${money.name(currency)} (${currency})` : null;

  if (signedIn) {
    return currencyLabel ? (
      <p className="flex items-center justify-center gap-1.5 text-sm text-content-muted">
        <Icon icon="solar:wallet-money-linear" width={16} />
        {t("yourAccount", { currency: currencyLabel })}
      </p>
    ) : null;
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-content-muted">
      <Icon icon="solar:global-linear" width={16} aria-hidden />
      <span>{t("label")}</span>
      <CountrySelect
        value={country}
        onChange={onChange}
        size="middle"
        placeholder={t("choose")}
        aria-label={t("aria")}
        className="w-52"
        popupMatchSelectWidth={260}
      />
      {currencyLabel && <span>· {currencyLabel}</span>}
    </div>
  );
}
