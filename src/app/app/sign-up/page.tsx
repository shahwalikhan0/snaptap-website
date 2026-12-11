"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { Form, Input, Upload, Select } from "antd";
import { useLocale, useTranslations } from "next-intl";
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
import { CountrySelect } from "@/app/app/components/CountrySelect";
import { useCurrencies, useVisitorCountry } from "@/app/hooks/useCountries";
import { useMoney } from "@/app/hooks/useMoney";
import { Icon } from "@iconify/react";
import { Button } from "@/app/app/components/ui";
import { AuthHeading, AuthLayout } from "../components/auth/AuthLayout";

const SignUpPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm<SignUpFormValues>();
  const router = useRouter();
  const [image, setImage] = useState<RcFile | null>(null);
  const [showMore, setShowMore] = useState(false);
  const money = useMoney();
  const t = useTranslations("auth");
  // Server messages are English; outside English the translated line is used.
  const en = useLocale() === "en";

  // Country: prefilled with the visitor's (the country the pricing page
  // showed, else the IP guess) and always confirmed by the person signing
  // up. It decides the billing currency; there is no currency field.
  const visitor = useVisitorCountry();
  const country = Form.useWatch("country", form);
  useEffect(() => {
    if (visitor.country && !form.getFieldValue("country")) {
      form.setFieldValue("country", visitor.country);
    }
  }, [visitor.country, form]);
  const billingCurrency = visitor.countries?.find((c) => c.code === country)?.currency;

  // Product price currency: the label on the brand's own product prices,
  // separate from billing. It follows the country (its billing currency) until
  // the person picks one themselves; prices are never converted.
  const { currencies } = useCurrencies();
  const [productCurrencyTouched, setProductCurrencyTouched] = useState(false);
  useEffect(() => {
    if (productCurrencyTouched || !currencies) return;
    const follow =
      billingCurrency && currencies.some((c) => c.code === billingCurrency)
        ? billingCurrency
        : "USD";
    form.setFieldValue("product_currency", follow);
  }, [billingCurrency, currencies, productCurrencyTouched, form]);
  const productCurrency = Form.useWatch("product_currency", form);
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
      setConflictMessage(en ? (data?.message ?? null) : null);
      start();
      toast.success(t("resend.linkOnItsWay"));
    } catch (err: unknown) {
      const cooldown = readCooldown(err);
      if (cooldown.isCooldown) {
        start(cooldown.retryAfterSeconds ?? undefined);
        setConflictVariant("unverified-cooldown");
        setConflictMessage(en ? cooldown.message : null);
      } else if (axios.isAxiosError(err)) {
        toast.error(
          err.code === "ERR_NETWORK"
            ? t("errors.serverConnectionFailed")
            : err.response?.data?.error || t("errors.resendLinkFailed"),
        );
      } else {
        toast.error(t("errors.resendLinkFailed"));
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
      if (values.product_currency) formData.append("product_currency", values.product_currency);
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
        toast.success(t("signup.success"));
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
          setConflictMessage(en ? (conflict.error ?? null) : null);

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
            errors: [t("signup.usernameTaken")],
          });
        }
        if (conflict.nameInUse) {
          fieldErrors.push({
            name: "name",
            errors: [t("signup.brandNameTaken")],
          });
        }
        if (fieldErrors.length > 0) {
          form.setFields(fieldErrors);
          form.scrollToField(fieldErrors[0].name);
          toast.error((en && conflict.error) || t("signup.detailsInUse"));
          return;
        }

        toast.error(conflict.error || t("signup.failed"));
        return;
      }

      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error(t("errors.serverConnectionFailed"));
        } else if (
          err.response?.data?.field === "country" ||
          err.response?.data?.field === "product_currency"
        ) {
          // The server validates both against its own lists; show its answer
          // on the field rather than as a toast.
          const field = err.response.data.field as "country" | "product_currency";
          form.setFields([{ name: field, errors: [String(err.response.data.error)] }]);
          form.scrollToField(field);
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error(t("signup.failed"));
        }
      } else if (err instanceof Error && err.name !== "ValidationError") {
        toast.error(t("signup.failed"));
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
      toast.success(t("resend.linkOnItsWay"));
    } catch (err: unknown) {
      const cooldown = readCooldown(err);
      if (cooldown.isCooldown) {
        start(cooldown.retryAfterSeconds ?? undefined);
        toast.info((en && cooldown.message) || t("resend.linkRecent"));
      } else {
        toast.error(t("errors.resendLinkFailed"));
      }
    } finally {
      setResending(false);
    }
  };

  const switchTo = { prompt: t("switch.haveAccount"), label: t("switch.signIn"), href: "/app/login" };
  const strong = (chunks: React.ReactNode) => (
    <span className="font-medium text-content">{chunks}</span>
  );
  const legal = (href: string) => {
    const LegalLink = (chunks: React.ReactNode) => (
      <Link href={href} className="underline underline-offset-2 hover:text-content-muted">
        {chunks}
      </Link>
    );
    return LegalLink;
  };

  // After a successful sign-up that needs verification. This used to be a
  // toast over the still-filled form, which looked like nothing had happened
  // and invited a second submit.
  if (sentTo) {
    return (
      <AuthLayout switchTo={switchTo}>
        <div className="mb-6 flex size-12 items-center justify-center rounded-brand bg-brand-subtle text-brand-text">
          <Icon icon="solar:letter-linear" width={24} />
        </div>
        <AuthHeading title={t("signup.sent.title")}>
          {t.rich("signup.sent.body", { email: sentTo, strong })}
        </AuthHeading>
        <div className="space-y-3">
          <Link
            href="/app/login"
            className="flex w-full items-center justify-center rounded-full bg-brand px-6 py-3 text-[15px] font-semibold text-content-on-brand transition-colors hover:bg-brand-hover"
          >
            {t("signup.sent.goToSignIn")}
          </Link>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={resendFromSentScreen}
            loading={resending}
            disabled={isCoolingDown}
          >
            {isCoolingDown
              ? t("resend.resendLinkIn", { seconds: secondsLeft })
              : t("resend.resendLink")}
          </Button>
        </div>
        <p className="mt-6 text-sm text-content-muted">
          {t.rich("signup.sent.spam", {
            button: (chunks) => (
              <button
                type="button"
                onClick={() => {
                  setSentTo(null);
                  reset();
                }}
                className="font-medium text-brand-text hover:underline underline-offset-4"
              >
                {chunks}
              </button>
            ),
          })}
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout switchTo={switchTo}>
      <AuthHeading title={t("signup.title")}>{t("signup.subtitle")}</AuthHeading>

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
          label={t("signup.brandName")}
          rules={[{ required: true, message: t("signup.brandNameRequired") }]}
        >
          <Input size="large" autoComplete="organization" autoFocus />
        </Form.Item>

        <Form.Item
          name="username"
          label={t("signup.username")}
          extra={t("signup.usernameHint")}
          rules={[
            { required: true, message: t("signup.usernameRequired") },
            { pattern: /^[^\s]+$/, message: t("signup.usernameNoSpaces") },
            // Mirrors the server rule (utils/username.js). Login accepts
            // a username OR an email, so a username shaped like an
            // address would collide with somebody else's account.
            { pattern: /^[^@]*$/, message: t("signup.usernameNoAt") },
          ]}
          getValueFromEvent={(e) =>
            e.target.value.replace(/\s/g, "").toLowerCase()
          }
        >
          <Input
            size="large"
            dir="ltr"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
          />
        </Form.Item>

        <Form.Item
          name="email"
          label={t("signup.email")}
          rules={[
            { required: true, message: t("validation.emailRequired") },
            { type: "email", message: t("validation.emailInvalid") },
          ]}
        >
          <Input size="large" dir="ltr" type="email" autoComplete="email" spellCheck={false} />
        </Form.Item>

        <Form.Item
          name="password"
          label={t("signup.password")}
          extra={t("signup.passwordHint")}
          rules={[
            { required: true, message: t("signup.passwordRequired") },
            { min: 6, message: t("validation.minPassword") },
          ]}
        >
          <Input.Password size="large" dir="ltr" autoComplete="new-password" />
        </Form.Item>

        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="phone"
            label={t("signup.phone")}
            extra={t("signup.phoneHint")}
            rules={[
              { required: true, message: t("signup.phoneRequired") },
              {
                validator: (_, value) =>
                  !value || validatePhone(value)
                    ? Promise.resolve()
                    : Promise.reject(t("signup.phoneInvalid")),
              },
            ]}
          >
            <Input size="large" dir="ltr" type="tel" inputMode="tel" autoComplete="tel" />
          </Form.Item>

          <Form.Item
            name="country"
            label={t("signup.country")}
            extra={
              billingCurrency
                ? t("signup.countryHintCurrency", {
                    currencyName: money.name(billingCurrency),
                    code: billingCurrency,
                  })
                : t("signup.countryHint")
            }
            rules={[{ required: true, message: t("signup.countryRequired") }]}
          >
            <CountrySelect placeholder={t("signup.countrySearch")} />
          </Form.Item>
        </div>

        <Form.Item
          name="product_currency"
          label={t("signup.productCurrency")}
          extra={t("signup.productCurrencyHint", {
            example: money.price(120, productCurrency || "USD"),
          })}
          rules={[{ required: true, message: t("signup.productCurrencyRequired") }]}
        >
          <Select
            size="large"
            showSearch
            optionFilterProp="search"
            loading={!currencies}
            onChange={() => setProductCurrencyTouched(true)}
            options={(currencies ?? []).map((c) => ({
              value: c.code,
              label: `${money.name(c.code)} (${c.code})`,
              search: `${money.name(c.code)} ${c.name} ${c.code}`.toLowerCase(),
            }))}
          />
        </Form.Item>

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
          {t("signup.more")}
          <span className="flex items-center gap-1 text-xs font-normal text-content-subtle">
            {t("signup.optional")}
            <Icon
              icon="solar:alt-arrow-down-linear"
              width={16}
              className={showMore ? "rotate-180 transition-transform" : "transition-transform"}
            />
          </span>
        </button>
        <div id="signup-more" hidden={!showMore}>
          <Form.Item name="website_url" label={t("signup.website")}>
            <Input
              size="large"
              dir="ltr"
              autoComplete="url"
              placeholder={t("signup.websitePlaceholder")}
              spellCheck={false}
            />
          </Form.Item>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item name="category" label={t("signup.category")}>
              <Select size="large" placeholder={t("signup.categoryPlaceholder")} allowClear>
                {CATEGORIES.map((category) => (
                  <Select.Option key={category} value={category}>
                    {category}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="location" label={t("signup.headquarters")}>
              <Input
                size="large"
                placeholder={t("signup.headquartersPlaceholder")}
                autoComplete="address-level2"
              />
            </Form.Item>
          </div>
          {/* Not bound to the form: the file is held in `image` state, and a bound
              Upload gets antd's `value` prop, which it doesn't accept. */}
          <Form.Item label={t("signup.logo")} extra={t("signup.logoHint")}>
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
                {t("signup.chooseFile")}
              </Button>
            </Upload>
          </Form.Item>
        </div>

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          {t("signup.submit")}
        </Button>

        {/* Policy consent. Gateway review expects the terms a buyer is
            agreeing to be reachable from the point of sign-up, not only
            from the footer. */}
        <p className="mt-4 text-center text-xs leading-relaxed text-content-subtle">
          {t.rich("signup.consent", {
            terms: legal("/navigations/terms"),
            privacy: legal("/navigations/privacy"),
            refunds: legal("/navigations/refunds"),
          })}
        </p>
      </Form>

      <p className="mt-8 text-center text-sm text-content-muted">
        {t("signup.haveAccount")}{" "}
        <Link href="/app/login" className="font-medium text-brand-text hover:underline underline-offset-4">
          {t("signup.signIn")}
        </Link>
      </p>
    </AuthLayout>
  );
};

export default SignUpPage;
