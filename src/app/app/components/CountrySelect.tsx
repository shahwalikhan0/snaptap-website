"use client";

import { useId, useMemo } from "react";
import { Select } from "antd";
import { useTranslations } from "next-intl";
import { useCountries } from "@/app/hooks/useCountries";
import { useFormatLocale } from "@/app/hooks/useFormatLocale";
import { countryName } from "@/app/app/services/countryApi";
import { labelClasses, hintClasses, errorClasses } from "@/app/app/components/ui/fieldStyles";

export interface CountrySelectProps {
  value?: string | null;
  onChange?: (code: string) => void;
  /** Passed by antd's Form.Item; also used to link the label. */
  id?: string;
  label?: string;
  required?: boolean;
  hint?: React.ReactNode;
  error?: string;
  placeholder?: string;
  size?: "middle" | "large";
  className?: string;
  /** Borderless, for inline use ("Prices for [Saudi Arabia ▾]"). */
  variant?: "outlined" | "borderless" | "filled";
  popupMatchSelectWidth?: boolean | number;
  "aria-label"?: string;
}

/**
 * THE country picker — signup, manage profile and the pricing pages all use
 * this one component, fed by GET /country (no hardcoded list, see
 * useCountries).
 *
 * Searchable by the country's name in the current language, its English name
 * and its code, so "saud", "السعودية" and "sa" all find Saudi Arabia.
 *
 * A value that is no longer in the list (a country SnapTap has since hidden)
 * is still shown, by code, rather than blanking the field: the server lets a
 * brand keep the country it already has.
 */
export function CountrySelect({
  value,
  onChange,
  id,
  label,
  required,
  hint,
  error,
  placeholder,
  size = "large",
  className,
  variant,
  popupMatchSelectWidth,
  "aria-label": ariaLabel,
}: CountrySelectProps) {
  const fallbackId = useId();
  const fieldId = id ?? fallbackId;
  const locale = useFormatLocale();
  const t = useTranslations("common");
  const { countries, loading, error: loadError, retry } = useCountries();

  const options = useMemo(() => {
    const list = (countries ?? []).map((c) => ({
      value: c.code,
      label: countryName(c, locale),
      search: `${countryName(c, locale)} ${c.name} ${c.code}`.toLowerCase(),
    }));
    if (value && countries && !countries.some((c) => c.code === value)) {
      list.push({ value, label: value, search: value.toLowerCase() });
    }
    return list.sort((a, b) => a.label.localeCompare(b.label, locale));
  }, [countries, locale, value]);

  const message = error ?? (loadError ? t("country.loadFailed") : undefined);

  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className={labelClasses}>
          {label}
          {required && <span className="ms-0.5 text-danger">*</span>}
        </label>
      )}
      <Select
        id={fieldId}
        showSearch
        size={size}
        variant={variant}
        className="w-full"
        popupMatchSelectWidth={popupMatchSelectWidth}
        placeholder={placeholder ?? t("country.placeholder")}
        loading={loading}
        disabled={loadError && !countries}
        status={message ? "error" : undefined}
        value={value || undefined}
        onChange={(code: string) => onChange?.(code)}
        options={options}
        optionFilterProp="search"
        filterOption={(input, option) =>
          Boolean(option?.search?.includes(input.trim().toLowerCase()))
        }
        aria-label={ariaLabel ?? label}
        notFoundContent={loading ? t("loading") : t("country.noMatch")}
      />
      {message ? (
        <p className={errorClasses}>
          {message}
          {loadError && (
            <button
              type="button"
              onClick={retry}
              className="ms-2 font-semibold text-brand-text underline-offset-2 hover:underline"
            >
              {t("retry")}
            </button>
          )}
        </p>
      ) : (
        hint && <div className={hintClasses}>{hint}</div>
      )}
    </div>
  );
}
