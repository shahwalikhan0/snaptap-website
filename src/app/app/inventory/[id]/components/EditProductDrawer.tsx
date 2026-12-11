"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { Drawer, Switch } from "antd";
import { Icon } from "@iconify/react";
import { useLocale, useTranslations } from "next-intl";

import { Button, Input, Select, Textarea } from "@/app/app/components/ui";
import { cn } from "@/app/utils/cn";
import { BASE_CURRENCY } from "@/app/utils/currency";
import { CATEGORIES } from "@/app/constants/categories";
import type { Product } from "../../types";

/** What the drawer hands back. `image` only when a new one was picked. */
export interface ProductDraft {
  name: string;
  price: string;
  category: string;
  description: string;
  is_active: boolean;
  image: File | null;
}

interface EditProductDrawerProps {
  open: boolean;
  product: Product;
  saving: boolean;
  onClose: () => void;
  onSave: (draft: ProductDraft) => void;
}

const fromProduct = (p: Product): ProductDraft => ({
  name: p.name ?? "",
  price: p.price != null ? String(Number(p.price)) : "",
  category: p.category ?? "",
  description: p.description ?? "",
  is_active: !!p.is_active,
  image: null,
});

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }));

/**
 * Editing a product in a side sheet rather than a centred modal: the page
 * stays visible beside it, the form has the full height to breathe, and the
 * save bar is pinned to the bottom instead of scrolling away under a long
 * description. Fields are grouped the way the page is — media, details,
 * visibility.
 *
 * The draft is local and is reset from the product each time the sheet
 * opens, so closing without saving really discards. (It used to edit a form
 * instance shared with the page, which kept abandoned edits for next time.)
 */
export function EditProductDrawer({
  open,
  product,
  saving,
  onClose,
  onSave,
}: EditProductDrawerProps) {
  const [draft, setDraft] = useState<ProductDraft>(() => fromProduct(product));
  const [submitted, setSubmitted] = useState(false);
  const t = useTranslations("inventory.edit");
  // The sheet comes in from the reading-end edge: the left in Arabic.
  const placement = useLocale() === "ar" ? "left" : "right";

  useEffect(() => {
    if (open) {
      setDraft(fromProduct(product));
      setSubmitted(false);
    }
  }, [open, product]);

  const set = <K extends keyof ProductDraft>(key: K, value: ProductDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const errors = {
    name: draft.name.trim() ? undefined : t("errors.name"),
    price:
      draft.price.trim() !== "" && Number(draft.price) >= 0 && Number.isFinite(Number(draft.price))
        ? undefined
        : t("errors.price"),
    category: draft.category ? undefined : t("errors.category"),
  };
  const valid = !errors.name && !errors.price && !errors.category;

  const original = fromProduct(product);
  const dirty =
    draft.image !== null ||
    (["name", "price", "category", "description", "is_active"] as const).some(
      (k) => draft[k] !== original[k],
    );

  const submit = () => {
    setSubmitted(true);
    if (valid && dirty) onSave({ ...draft, name: draft.name.trim() });
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="min(520px, 100vw)"
      placement={placement}
      destroyOnHidden
      title={
        <div>
          <p className="text-base font-bold text-content">{t("title")}</p>
          <p className="truncate text-xs font-normal text-content-subtle">{product.name}</p>
        </div>
      }
      styles={{ body: { padding: 0 } }}
      footer={
        <div className="flex items-center justify-between gap-3 py-1">
          <p className="text-xs text-content-subtle">
            {dirty ? t("unsaved") : t("noChanges")}
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="md" onClick={onClose}>
              {t("cancel")}
            </Button>
            <Button size="md" loading={saving} disabled={!dirty} onClick={submit}>
              {t("save")}
            </Button>
          </div>
        </div>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="divide-y divide-surface-line"
      >
        <FormSection title={t("media")} description={t("mediaHint")}>
          <ImagePicker
            currentUrl={product.image_url}
            file={draft.image}
            onChange={(f) => set("image", f)}
          />
        </FormSection>

        <FormSection title={t("details")}>
          <div className="space-y-4">
            <Input
              label={t("name")}
              required
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
              error={submitted ? errors.name : undefined}
              maxLength={120}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label={t("price")}
                required
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                value={draft.price}
                onChange={(e) => set("price", e.target.value)}
                trailing={<span className="text-xs font-semibold">{product.currency ?? BASE_CURRENCY}</span>}
                error={submitted ? errors.price : undefined}
              />
              <Select
                label={t("category")}
                required
                options={CATEGORY_OPTIONS}
                placeholder={t("categoryPlaceholder")}
                value={draft.category}
                onChange={(e) => set("category", e.target.value)}
                error={submitted ? errors.category : undefined}
              />
            </div>
            <Textarea
              label={t("description")}
              rows={5}
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              hint={t("descriptionHint")}
              maxLength={2000}
            />
          </div>
        </FormSection>

        <FormSection title={t("visibility")}>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-control border border-surface-line bg-surface-inset p-4">
            <span>
              <span className="block text-sm font-semibold text-content">
                {draft.is_active ? t("live") : t("hidden")}
              </span>
              <span className="block text-xs text-content-muted">
                {draft.is_active ? t("liveHint") : t("hiddenHint")}
              </span>
            </span>
            <Switch checked={draft.is_active} onChange={(v) => set("is_active", v)} />
          </label>
        </FormSection>

        {/* Enter in a field submits, as in any form. */}
        <button type="submit" hidden />
      </form>
    </Drawer>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="px-6 py-5">
      <h3 className="text-sm font-semibold text-content">{title}</h3>
      {description && <p className="mt-0.5 text-xs text-content-subtle">{description}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

/**
 * The current image with a drop zone over it: drop or pick a file and the
 * new one previews in place before anything is uploaded.
 */
function ImagePicker({
  currentUrl,
  file,
  onChange,
}: {
  currentUrl: string | null;
  file: File | null;
  onChange: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const t = useTranslations("inventory.edit");
  const [dragging, setDragging] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const shown = preview ?? currentUrl;

  const pick = (f: File | undefined | null) => {
    if (f && f.type.startsWith("image/")) onChange(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files?.[0]);
  };

  return (
    <div>
      <div
        aria-label={t("imageLabel")}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "group relative flex aspect-[16/9] max-h-56 w-full items-center justify-center overflow-hidden rounded-control border border-dashed bg-surface-inset transition-colors",
          dragging ? "border-brand bg-brand-subtle" : "border-surface-line-strong",
        )}
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element -- object URL or CDN URL
          <img src={shown} alt="" className="size-full object-contain p-4" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-content-subtle">
            <Icon icon="solar:gallery-add-linear" width={32} />
            <span className="text-sm">{t("dropHere")}</span>
          </div>
        )}
        {file && (
          <span className="absolute start-3 top-3 rounded-full bg-surface-card/95 px-2.5 py-1 text-xs font-semibold text-brand-text shadow-card">
            {t("newImage")}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
          <Icon icon="solar:upload-minimalistic-linear" width={15} />
          {shown ? t("replaceImage") : t("uploadImage")}
        </Button>
        {file && (
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}>
            {t("keepCurrent")}
          </Button>
        )}
        <span className="text-xs text-content-subtle">{t("fileHint")}</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
