"use client";

import { InputNumber, Slider } from "antd";

export const CUSTOM_MIN_PRODUCTS = 81;
const SLIDER_MAX = 500;
const INPUT_MAX = 1000;

interface CustomPlanSizerProps {
  value: number;
  onChange: (products: number) => void;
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
export function CustomPlanSizer({ value, onChange }: CustomPlanSizerProps) {
  return (
    <div className="mt-4 rounded-control border border-surface-line bg-surface-inset p-3">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="custom-plan-size" className="text-sm font-semibold text-content">
          Products
        </label>
        <InputNumber
          id="custom-plan-size"
          size="small"
          min={CUSTOM_MIN_PRODUCTS}
          max={INPUT_MAX}
          value={value}
          onChange={(v) => onChange(v ?? CUSTOM_MIN_PRODUCTS)}
          className="w-20"
        />
      </div>
      <Slider
        min={CUSTOM_MIN_PRODUCTS}
        max={SLIDER_MAX}
        value={Math.min(value, SLIDER_MAX)}
        onChange={onChange}
        className="!mb-0 !mt-3"
        aria-label="Number of products"
      />
    </div>
  );
}
