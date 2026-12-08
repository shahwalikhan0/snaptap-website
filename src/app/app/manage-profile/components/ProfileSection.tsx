"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/app/utils/toast";
import { Icon } from "@iconify/react";

import { Avatar, Button, Input, Textarea } from "@/app/app/components/ui";
import type { AdminDataType } from "@/app/app/types/admin-data";
import { SettingsCard } from "./SettingsCard";
import type { ProfileDraft } from "../types";

const fromAdmin = (a: AdminDataType): ProfileDraft => ({
  username: a.username ?? "",
  name: a.name ?? "",
  description: a.description ?? "",
  image_url: a.image_url ?? null,
});

/** Mirrors the server (utils/username.js): no spaces, and no "@" — login
 *  takes a username or an email, so an address-shaped username would
 *  collide with somebody's email. */
const usernameError = (u: string) =>
  !u.trim()
    ? "Choose a username."
    : /\s/.test(u)
      ? "Usernames can't contain spaces."
      : u.includes("@")
        ? 'Usernames can\'t contain "@".'
        : undefined;

const AVATAR_PX = 256;

/**
 * Shrinks a picked photo to a 256px square JPEG data URL.
 *
 * The photo travels inside the JSON body of the profile update, and the
 * server parses JSON with Express's default 100 KB limit — so any ordinary
 * phone photo failed with a generic "Failed to update profile". At 256px it
 * is ~20 KB, which is also all an avatar is ever drawn at.
 */
async function toAvatarDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = AVATAR_PX;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  // Centre crop to a square, so a portrait photo isn't squashed.
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_PX,
    AVATAR_PX,
  );
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

interface ProfileSectionProps {
  admin: AdminDataType;
  saving: boolean;
  onSave: (draft: ProfileDraft) => Promise<{ field?: string; error?: string } | void>;
  passwordSaving: boolean;
  onChangePassword: (current: string, next: string) => Promise<boolean>;
}

export function ProfileSection({
  admin,
  saving,
  onSave,
  passwordSaving,
  onChangePassword,
}: ProfileSectionProps) {
  /* ── Profile ── */
  const [draft, setDraft] = useState<ProfileDraft>(() => fromAdmin(admin));
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<{ field?: string; error?: string }>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(fromAdmin(admin));
    setSubmitted(false);
    setServerError({});
  }, [admin]);

  const original = fromAdmin(admin);
  const dirty = (Object.keys(draft) as (keyof ProfileDraft)[]).some(
    (k) => draft[k] !== original[k],
  );
  const set = <K extends keyof ProfileDraft>(k: K, v: ProfileDraft[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    if (serverError.field === k) setServerError({});
  };

  const uError =
    (submitted ? usernameError(draft.username) : undefined) ??
    (serverError.field === "username" ? serverError.error : undefined);

  const saveProfile = async () => {
    setSubmitted(true);
    if (usernameError(draft.username) || !dirty) return;
    const result = await onSave({
      ...draft,
      username: draft.username.trim().toLowerCase(),
      name: draft.name.trim(),
    });
    if (result?.field) setServerError(result);
  };

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("That file isn't an image.");
      return;
    }
    try {
      set("image_url", await toAvatarDataUrl(file));
    } catch {
      toast.error("Couldn't read that image. Try a JPG or PNG.");
    }
  };

  /* ── Password ── */
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwSubmitted, setPwSubmitted] = useState(false);
  const pwErrors = {
    current: pw.current ? undefined : "Enter your current password.",
    next:
      pw.next.length >= 6 ? undefined : "Use at least 6 characters.",
    confirm: pw.confirm === pw.next ? undefined : "Doesn't match the new password.",
  };
  const pwDirty = !!(pw.current || pw.next || pw.confirm);

  const savePassword = async () => {
    setPwSubmitted(true);
    if (pwErrors.current || pwErrors.next || pwErrors.confirm) return;
    const ok = await onChangePassword(pw.current, pw.next);
    if (ok) {
      setPw({ current: "", next: "", confirm: "" });
      setPwSubmitted(false);
    }
  };

  return (
    <div className="space-y-6">
      <SettingsCard
        title="Profile"
        description="How you appear across SnapTap."
        onSubmit={saveProfile}
        footerNote={dirty ? "You have unsaved changes." : "Usernames are saved in lowercase."}
        footerAction={
          <>
            {dirty && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(original)}>
                Discard
              </Button>
            )}
            <Button type="submit" size="sm" loading={saving} disabled={!dirty}>
              Save profile
            </Button>
          </>
        }
      >
        <div className="mb-6 flex items-center gap-4">
          <Avatar key={draft.image_url ?? "none"} src={draft.image_url} name={draft.name || draft.username} size="xl" />
          <div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
                <Icon icon="solar:upload-minimalistic-linear" width={15} />
                {draft.image_url ? "Change photo" : "Upload photo"}
              </Button>
              {draft.image_url && (
                <Button type="button" size="sm" variant="ghost" onClick={() => set("image_url", null)}>
                  Remove
                </Button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-content-subtle">
              JPG or PNG. Cropped to a square.
            </p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              pickPhoto(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Display name"
            value={draft.name}
            onChange={(e) => set("name", e.target.value)}
            autoComplete="name"
            maxLength={80}
          />
          <Input
            label="Username"
            required
            value={draft.username}
            onChange={(e) => set("username", e.target.value)}
            leading={<span className="text-sm">@</span>}
            // "@" is narrower than the 17px icons the default inset is sized for.
            className="pl-8"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            error={uError}
            maxLength={40}
          />
          <div className="sm:col-span-2">
            <Input
              label="Email"
              type="email"
              value={admin.email ?? ""}
              disabled
              hint="Your sign-in email can't be changed here."
            />
          </div>
          <div className="sm:col-span-2">
            <Textarea
              label="Bio"
              rows={4}
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="A sentence or two about your business."
              maxLength={500}
              hint={`${draft.description.length}/500`}
            />
          </div>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Password"
        description="Use at least 6 characters."
        onSubmit={savePassword}
        footerNote="Forgot it? Sign out and use “Forgot password” on the sign-in page."
        footerAction={
          <Button type="submit" size="sm" loading={passwordSaving} disabled={!pwDirty}>
            Update password
          </Button>
        }
      >
        {/* A hidden username lets password managers file the new password
            under the right account. */}
        <input type="text" autoComplete="username" value={admin.email ?? ""} readOnly hidden />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 sm:max-w-[calc(50%-0.5rem)]">
            <Input
              label="Current password"
              type="password"
              autoComplete="current-password"
              value={pw.current}
              onChange={(e) => setPw({ ...pw, current: e.target.value })}
              error={pwSubmitted ? pwErrors.current : undefined}
            />
          </div>
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            value={pw.next}
            onChange={(e) => setPw({ ...pw, next: e.target.value })}
            error={pwSubmitted ? pwErrors.next : undefined}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={pw.confirm}
            onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
            error={pwSubmitted ? pwErrors.confirm : undefined}
          />
        </div>
      </SettingsCard>
    </div>
  );
}
