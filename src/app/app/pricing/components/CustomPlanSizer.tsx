"use client";

import { InputNumber, Slider } from "antd";
import { useTranslations } from "next-intl";

export const CUSTOM_MIN_PRODUCTS = 81;
const SLIDER_MAX = 500;
const INPUT_MAX = 1000;

interface CustomPlanSizerProps {
  value: number;
  onChange: (products: number) => void;
  /**
   * Lowest allowed size. Defaults to the custom plan's floor; a signed-in
   * brand passes the larger of that and the products it already has, so it
   * can't size the plan below its own inventory.
   */
  min?: number;
}

/**
 * The custom plan's one input: how many products it should hold. The price
 * on the card is re-quoted by the server as this moves.
 *
 * The slider stops at 500 because past that a drag is too coarse to land on a
 * number; the field takes up to 1,000 for anyone who knows what they need.
 * No colour props on the slider: AntdProvider already themes it from the
 * brand role, which the hard-coded `BRAND` colours here used to bypass.
 */
export function CustomPlanSizer({
  value,
  onChange,
  min = CUSTOM_MIN_PRODUCTS,
}: CustomPlanSizerProps) {
  const t = useTranslations("pricing.sizer");
  const sliderMax = Math.max(SLIDER_MAX, min);
  return (
    <div className="mt-4 rounded-control border border-surface-line bg-surface-inset p-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="custom-plan-size" className="text-sm font-semibold text-content">
          {t("label")}
        </label>
        <InputNumber
          id="custom-plan-size"
          size="small"
          min={min}
          max={INPUT_MAX}
          value={value}
          onChange={(v) => onChange(v ?? min)}
          className="w-20"
        />
      </div>
      <Slider
        min={min}
        max={sliderMax}
        value={Math.min(value, sliderMax)}
        onChange={onChange}
        className="!mb-0 !mt-3"
        aria-label={t("aria")}
      />
    </div>
  );
}
