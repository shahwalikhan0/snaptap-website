"use client";

import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";

import { Button, Input, Select } from "@/app/app/components/ui";
import { CATEGORIES } from "@/app/constants/categories";
import { COUNTRIES } from "@/app/constants/countries";
import { SettingsCard } from "./SettingsCard";
import type { BrandDraft } from "../types";

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));
const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({ value: c.code, label: c.name }));

const phoneOk = (v: string) => /^\+?\d{10,14}$/.test(v.replace(/[\s-]/g, ""));

interface BrandSectionProps {
  /** `null` while the brand's details are still loading. */
  initial: BrandDraft | null;
  saving: boolean;
  onSave: (draft: BrandDraft) => void;
}

export function BrandSection({ initial, saving, onSave }: BrandSectionProps) {
  const empty: BrandDraft = { website_url: "", category: "", phone: "", country: "", location: "" };
  const [draft, setDraft] = useState<BrandDraft>(initial ?? empty);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initial) {
      setDraft(initial);
      setSubmitted(false);
    }
  }, [initial]);

  const original = initial ?? empty;
  const dirty = (Object.keys(draft) as (keyof BrandDraft)[]).some((k) => draft[k] !== original[k]);
  const set = (k: keyof BrandDraft, v: string) => setDraft((d) => ({ ...d, [k]: v }));

  const errors = {
    phone: !draft.phone.trim()
      ? "Add a contact number."
      : phoneOk(draft.phone)
        ? undefined
        : "Use 10–14 digits, with an optional leading +.",
    country: draft.country ? undefined : "Pick your country.",
    website_url:
      !draft.website_url || /^https?:\/\/\S+\.\S+/.test(draft.website_url)
        ? undefined
        : "Start with https://",
  };

  const save = () => {
    setSubmitted(true);
    if (errors.phone || errors.country || errors.website_url || !dirty) return;
    onSave({
      ...draft,
      website_url: draft.website_url.trim(),
      location: draft.location.trim(),
    });
  };

  return (
    <SettingsCard
      title="Brand details"
      description="Shown on your public showcase, and used for billing."
      onSubmit={save}
      footerNote={dirty ? "You have unsaved changes." : "Country sets your billing region and regional pricing."}
      footerAction={
        <>
          {dirty && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(original)}>
              Discard
            </Button>
          )}
          <Button type="submit" size="sm" loading={saving} disabled={!dirty || !initial}>
            Save brand details
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Website"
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
          label="Category"
          options={CATEGORY_OPTIONS}
          placeholder="Select a category"
          value={draft.category}
          onChange={(e) => set("category", e.target.value)}
        />
        <Input
          label="Contact number"
          required
          type="tel"
          autoComplete="tel"
          placeholder="+1 234 567 8900"
          value={draft.phone}
          onChange={(e) => set("phone", e.target.value)}
          leading={<Icon icon="solar:phone-linear" width={17} />}
          error={submitted ? errors.phone : undefined}
        />
        <Select
          label="Country"
          required
          options={COUNTRY_OPTIONS}
          placeholder="Select your country"
          value={draft.country}
          onChange={(e) => set("country", e.target.value)}
          error={submitted ? errors.country : undefined}
        />
        <Input
          label="Headquarters"
          placeholder="City, Country"
          autoComplete="address-level2"
          value={draft.location}
          onChange={(e) => set("location", e.target.value)}
          leading={<Icon icon="solar:map-point-linear" width={17} />}
        />
      </div>
    </SettingsCard>
  );
}
