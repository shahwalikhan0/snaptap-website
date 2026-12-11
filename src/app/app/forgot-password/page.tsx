"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { Form, Input } from "antd";
import { useTranslations } from "next-intl";
import { toast } from "@/app/utils/toast";
import { Icon } from "@iconify/react";
import { sendForgotPasswordEmail } from "./services/forgotPasswordApi";
import { Button } from "@/app/app/components/ui";
import { AuthHeading, AuthLayout } from "../components/auth/AuthLayout";

const ForgotPasswordPage = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const router = useRouter();
  const t = useTranslations("auth");

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      await sendForgotPasswordEmail(values.email);

      toast.success(t("forgot.sent"), { autoClose: 4000 });

      // Keep loading=true so button stays disabled during redirect
      router.push(
        `/app/reset-password?email=${encodeURIComponent(values.email)}`,
      );
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error(t("errors.serverUnreachable"));
        } else if (err.response?.status === 404) {
          // On the field, where the user's eyes already are.
          form.setFields([
            {
              name: "email",
              errors: [
                err.response.data.error || t("forgot.notFound"),
              ],
            },
          ]);
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error(t("errors.generic"));
        }
      } else if (err instanceof Error && err.name !== "ValidationError") {
        toast.error(t("errors.generic"));
      }
      setLoading(false);
    }
  };

  return (
    <AuthLayout switchTo={{ prompt: t("switch.remembered"), label: t("switch.signIn"), href: "/app/login" }}>
      <Link
        href="/app/login"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-content-muted hover:text-content"
      >
        <Icon className="rtl:-scale-x-100" icon="solar:arrow-left-linear" width={16} />
        {t("forgot.back")}
      </Link>
      <AuthHeading title={t("forgot.title")}>{t("forgot.subtitle")}</AuthHeading>

      <Form
        form={form}
        name="forgot"
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
      >
        <Form.Item
          name="email"
          label={t("forgot.email")}
          rules={[
            { required: true, message: t("validation.emailRequired") },
            { type: "email", message: t("validation.emailInvalid") },
          ]}
        >
          <Input
            size="large"
            dir="ltr"
            type="email"
            autoComplete="email"
            spellCheck={false}
            autoFocus
          />
        </Form.Item>

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          {t("forgot.submit")}
        </Button>
      </Form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
