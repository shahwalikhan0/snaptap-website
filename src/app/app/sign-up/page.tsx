"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { Form, Input, Upload, Select } from "antd";
import {
  createBrandAccount,
  resendVerificationLink,
  readSignupConflict,
} from "./services/signupApi";
import {
  SignupConflictNotice,
  type SignupConflictVariant,
} from "./components/SignupConflictNotice";
import { useResendCooldown } from "@/app/hooks/useResendCooldown";
import { readCooldown } from "@/app/utils/resend";
import { RcFile } from "antd/es/upload/interface";
import { SignUpFormValues } from "./types";
import { toast } from "@/app/utils/toast";
import { CATEGORIES } from "@/app/constants/categories";
import { COUNTRIES } from "@/app/constants/countries";
import { Icon } from "@iconify/react";
import { Button } from "@/app/app/components/ui";
import { AuthHeading, AuthLayout } from "../components/auth/AuthLayout";

const SignUpPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm<SignUpFormValues>();
  const router = useRouter();
  const [image, setImage] = useState<RcFile | null>(null);
  const [showMore, setShowMore] = useState(false);
  /** Set once the account exists and a verification link was mailed. */
  const [sentTo, setSentTo] = useState<string | null>(null);

  // ── Email-collision state (409 from POST /brand/create) ───────────────────
  const [conflictVariant, setConflictVariant] =
    useState<SignupConflictVariant | null>(null);
  const [conflictEmail, setConflictEmail] = useState("");
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const { secondsLeft, isCoolingDown, start, reset } = useResendCooldown();

  const clearConflict = () => {
    setConflictVariant(null);
    setConflictEmail("");
    setConflictMessage(null);
    reset();
  };

  const handleResendVerification = async () => {
    if (!conflictEmail || resending || isCoolingDown) return;

    setResending(true);
    try {
      const data = await resendVerificationLink(conflictEmail);
      setConflictVariant("unverified-resent");
      // The 200 body is identical whether or not mail went out — just show it.
      setConflictMessage(data?.message ?? null);
      start();
      toast.success("A new verification link is on its way.");
    } catch (err: unknown) {
      const cooldown = readCooldown(err);
      if (cooldown.isCooldown) {
        start(cooldown.retryAfterSeconds ?? undefined);
        setConflictVariant("unverified-cooldown");
        setConflictMessage(cooldown.message);
      } else if (axios.isAxiosError(err)) {
        toast.error(
          err.code === "ERR_NETWORK"
            ? "Server connection failed."
            : err.response?.data?.error ||
                "Could not resend the link. Please try again.",
        );
      } else {
        toast.error("Could not resend the link. Please try again.");
      }
    } finally {
      setResending(false);
    }
  };

  const validatePhone = (phone: string) =>
    /^\+?(\d{10,14})$/.test(phone.replace(/[\s-]/g, ""));

  const handleSignUp = async () => {
    try {
      await form.validateFields();
      const values = form.getFieldsValue();
      clearConflict();
      setLoading(true);

      const formData = new FormData();
      formData.append("username", values.username);
      formData.append("email", values.email);
      formData.append("password", values.password);
      formData.append("phone", values.phone);
      formData.append("name", values.name);

      const storedPlanId = localStorage.getItem("selectedPlanId");
      if (storedPlanId) {
        formData.append("subscribed_package_id", storedPlanId);
      }

      const storedPlanScans = localStorage.getItem("selectedPlanScans");
      if (storedPlanScans) {
        formData.append("total_scans", storedPlanScans);
      }

      if (values.country) formData.append("country", values.country);
      if (values.location) formData.append("location", values.location);
      if (values.website_url)
        formData.append("website_url", values.website_url);
      if (values.category) formData.append("category", values.category);
      if (image) formData.append("image", image);

      const responseData = await createBrandAccount(formData);

      if (storedPlanId) localStorage.removeItem("selectedPlanId");
      if (storedPlanScans) localStorage.removeItem("selectedPlanScans");

      // Check if email verification is required
      if (responseData.requiresVerification) {
        // A link just went out, so the resend button starts cooling down.
        setSentTo(values.email);
        start();
        window.scrollTo({ top: 0 });
      } else {
        toast.success("Signup successful! Redirecting to login...");
        setTimeout(() => {
          router.push("/app/login");
        }, 2000);
      }
    } catch (err: unknown) {
      // ── 409: something the user typed is already taken ────────────────────
      const conflict = readSignupConflict(err);
      if (conflict) {
        if (conflict.emailInUse) {
          const email = String(form.getFieldValue("email") ?? "");
          setConflictEmail(email);
          setConflictMessage(conflict.error ?? null);

          if (conflict.accountVerified) {
            // A usable account already exists — point at login / reset.
            setConflictVariant("existing-verified");
            reset();
          } else if (conflict.resent) {
            // The server already mailed a fresh link for us. Start the
            // cooldown so the panel's own button can't immediately re-fire.
            setConflictVariant("unverified-resent");
            start();
          } else {
            // A link went out very recently — gate on the server's window.
            setConflictVariant("unverified-cooldown");
            start(conflict.retryAfterSeconds ?? undefined);
          }
          return;
        }

        // Field-level collisions: mark the offending field inline so the user
        // can see which one to change, not just a toast.
        const fieldErrors: {
          name: keyof SignUpFormValues;
          errors: string[];
        }[] = [];
        if (conflict.usernameInUse) {
          fieldErrors.push({
            name: "username",
            errors: ["That username is taken — try another."],
          });
        }
        if (conflict.nameInUse) {
          fieldErrors.push({
            name: "name",
            errors: ["That brand name is taken — try another."],
          });
        }
        if (fieldErrors.length > 0) {
          form.setFields(fieldErrors);
          form.scrollToField(fieldErrors[0].name);
          toast.error(
            conflict.error || "Some of your details are already in use.",
          );
          return;
        }

        toast.error(conflict.error || "Signup failed. Please try again.");
        return;
      }

      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error("Server connection failed.");
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error("Signup failed. Please try again.");
        }
      } else if (err instanceof Error && err.name !== "ValidationError") {
        toast.error("Signup failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const resendFromSentScreen = async () => {
    if (!sentTo || resending || isCoolingDown) return;
    setResending(true);
    try {
      await resendVerificationLink(sentTo);
      start();
      toast.success("A new verification link is on its way.");
    } catch (err: unknown) {
      const cooldown = readCooldown(err);
      if (cooldown.isCooldown) {
        start(cooldown.retryAfterSeconds ?? undefined);
        toast.info(
          cooldown.message ||
            "A link was sent very recently. Check your inbox and spam folder.",
        );
      } else {
        toast.error("Could not resend the link. Please try again.");
      }
    } finally {
      setResending(false);
    }
  };

  const switchTo = { prompt: "Already have an account?", label: "Sign in", href: "/app/login" };

  // After a successful sign-up that needs verification. This used to be a
  // toast over the still-filled form, which looked like nothing had happened
  // and invited a second submit.
  if (sentTo) {
    return (
      <AuthLayout switchTo={switchTo}>
        <div className="mb-6 flex size-12 items-center justify-center rounded-brand bg-brand-subtle text-brand-text">
          <Icon icon="solar:letter-linear" width={24} />
        </div>
        <AuthHeading title="Check your email">
          We sent a verification link to{" "}
          <span className="font-medium text-content">{sentTo}</span>. Open it to
          activate your account, then sign in.
        </AuthHeading>
        <div className="space-y-3">
          <Link
            href="/app/login"
            className="flex w-full items-center justify-center rounded-full bg-brand px-6 py-3 text-[15px] font-semibold text-content-on-brand transition-colors hover:bg-brand-hover"
          >
            Go to sign in
          </Link>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={resendFromSentScreen}
            loading={resending}
            disabled={isCoolingDown}
          >
            {isCoolingDown ? `Resend link in ${secondsLeft}s` : "Resend link"}
          </Button>
        </div>
        <p className="mt-6 text-sm text-content-muted">
          Nothing there? Check your spam folder, or{" "}
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              reset();
            }}
            className="font-medium text-brand-text hover:underline underline-offset-4"
          >
            use a different email
          </button>
          .
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout switchTo={switchTo}>
      <AuthHeading title="Start your free trial">
        7 days free, no card required. Set up your brand in under a minute.
      </AuthHeading>

      {conflictVariant && (
        <SignupConflictNotice
          variant={conflictVariant}
          email={conflictEmail}
          serverMessage={conflictMessage}
          resending={resending}
          isCoolingDown={isCoolingDown}
          secondsLeft={secondsLeft}
          onResend={handleResendVerification}
          onDismiss={clearConflict}
        />
      )}

      <Form
        form={form}
        name="signup"
        layout="vertical"
        onFinish={handleSignUp}
        requiredMark={false}
      >
        <Form.Item
          name="name"
          label="Brand name"
          rules={[{ required: true, message: "Enter your brand's name." }]}
        >
          <Input size="large" autoComplete="organization" autoFocus />
        </Form.Item>

        <Form.Item
          name="username"
          label="Username"
          extra="You can sign in with this or your email."
          rules={[
            { required: true, message: "Choose a username." },
            { pattern: /^[^\s]+$/, message: "Usernames can't contain spaces." },
            // Mirrors the server rule (utils/username.js). Login accepts
            // a username OR an email, so a username shaped like an
            // address would collide with somebody else's account.
            { pattern: /^[^@]*$/, message: 'Usernames can\'t contain "@".' },
          ]}
          getValueFromEvent={(e) =>
            e.target.value.replace(/\s/g, "").toLowerCase()
          }
        >
          <Input
            size="large"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
          />
        </Form.Item>

        <Form.Item
          name="email"
          label="Work email"
          rules={[
            { required: true, message: "Enter your email." },
            { type: "email", message: "That doesn't look like an email address." },
          ]}
        >
          <Input size="large" type="email" autoComplete="email" spellCheck={false} />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          extra="At least 6 characters."
          rules={[
            { required: true, message: "Choose a password." },
            { min: 6, message: "Use at least 6 characters." },
          ]}
        >
          <Input.Password size="large" autoComplete="new-password" />
        </Form.Item>

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="phone"
            label="Phone"
            extra="Needed for billing."
            rules={[
              { required: true, message: "Enter a phone number." },
              {
                validator: (_, value) =>
                  !value || validatePhone(value)
                    ? Promise.resolve()
                    : Promise.reject("Use 10–14 digits, with + for a country code."),
              },
            ]}
          >
            <Input size="large" type="tel" inputMode="tel" autoComplete="tel" />
          </Form.Item>

          <Form.Item
            name="country"
            label="Country"
            extra="Sets the prices you see."
            rules={[{ required: true, message: "Choose your country." }]}
          >
            <Select
              showSearch
              size="large"
              placeholder="Select"
              optionFilterProp="children"
            >
              {COUNTRIES.map((c) => (
                <Select.Option key={c.code} value={c.code}>
                  {c.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </div>

        {/* Optional details, deferred. All four can be set later in Manage
            Profile, and every field shown up front is one more reason to
            leave before the account exists. Hidden with CSS rather than
            unmounted so anything typed survives a collapse. */}
        <button
          type="button"
          aria-expanded={showMore}
          aria-controls="signup-more"
          onClick={() => setShowMore((v) => !v)}
          className="mb-4 flex w-full items-center justify-between rounded-control py-1 text-sm font-medium text-content-muted hover:text-content"
        >
          Add website, category and logo
          <span className="flex items-center gap-1 text-xs font-normal text-content-subtle">
            Optional
            <Icon
              icon="solar:alt-arrow-down-linear"
              width={16}
              className={showMore ? "rotate-180 transition-transform" : "transition-transform"}
            />
          </span>
        </button>
        <div id="signup-more" hidden={!showMore}>
          <Form.Item name="website_url" label="Website">
            <Input size="large" autoComplete="url" placeholder="yourbrand.com" spellCheck={false} />
          </Form.Item>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item name="category" label="Category">
              <Select size="large" placeholder="Select" allowClear>
                {CATEGORIES.map((category) => (
                  <Select.Option key={category} value={category}>
                    {category}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="location" label="Headquarters">
              <Input size="large" placeholder="City" autoComplete="address-level2" />
            </Form.Item>
          </div>
          {/* Not bound to the form: the file is held in `image` state, and a bound
              Upload gets antd's `value` prop, which it doesn't accept. */}
          <Form.Item label="Logo" extra="PNG, JPG or WebP. Square works best.">
            <Upload
              maxCount={1}
              accept=".png,.jpg,.jpeg,.webp"
              beforeUpload={(file) => {
                setImage(file);
                return false;
              }}
              onRemove={() => setImage(null)}
            >
              <Button type="button" variant="secondary" size="sm">
                <Icon icon="solar:upload-linear" width={16} />
                Choose file
              </Button>
            </Upload>
          </Form.Item>
        </div>

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          Create account
        </Button>

        {/* Policy consent. Gateway review expects the terms a buyer is
            agreeing to be reachable from the point of sign-up, not only
            from the footer. */}
        <p className="mt-4 text-center text-xs leading-relaxed text-content-subtle">
          By creating an account you agree to our{" "}
          <Link href="/navigations/terms" className="underline underline-offset-2 hover:text-content-muted">
            Terms
          </Link>
          ,{" "}
          <Link href="/navigations/privacy" className="underline underline-offset-2 hover:text-content-muted">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/navigations/refunds" className="underline underline-offset-2 hover:text-content-muted">
            Refund &amp; Cancellation Policy
          </Link>
          .
        </p>
      </Form>

      <p className="mt-8 text-center text-sm text-content-muted">
        Already have an account?{" "}
        <Link href="/app/login" className="font-medium text-brand-text hover:underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default SignUpPage;
