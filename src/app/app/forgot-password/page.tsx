"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import { Form, Input } from "antd";
import { toast } from "@/app/utils/toast";
import { Icon } from "@iconify/react";
import { sendForgotPasswordEmail } from "./services/forgotPasswordApi";
import { Button } from "@/app/app/components/ui";
import { AuthHeading, AuthLayout } from "../components/auth/AuthLayout";

const ForgotPasswordPage = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const router = useRouter();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      await sendForgotPasswordEmail(values.email);

      toast.success("Reset code sent! Check your email.", { autoClose: 4000 });

      // Keep loading=true so button stays disabled during redirect
      router.push(
        `/app/reset-password?email=${encodeURIComponent(values.email)}`,
      );
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.code === "ERR_NETWORK") {
          toast.error("Server unreachable. Check your connection.");
        } else if (err.response?.status === 404) {
          // On the field, where the user's eyes already are.
          form.setFields([
            {
              name: "email",
              errors: [
                err.response.data.error ||
                  "No account found with that email address.",
              ],
            },
          ]);
        } else if (err.response?.data?.error) {
          toast.error(err.response.data.error);
        } else {
          toast.error("Something went wrong. Please try again.");
        }
      } else if (err instanceof Error && err.name !== "ValidationError") {
        toast.error("Something went wrong. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <AuthLayout switchTo={{ prompt: "Remembered it?", label: "Sign in", href: "/app/login" }}>
      <Link
        href="/app/login"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-content-muted hover:text-content"
      >
        <Icon icon="solar:arrow-left-linear" width={16} />
        Back to sign in
      </Link>
      <AuthHeading title="Reset your password">
        Enter the email on your account and we&apos;ll send you a 6-digit code.
      </AuthHeading>

      <Form
        form={form}
        name="forgot"
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
      >
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Enter your email." },
            { type: "email", message: "That doesn't look like an email address." },
          ]}
        >
          <Input
            size="large"
            type="email"
            autoComplete="email"
            spellCheck={false}
            autoFocus
          />
        </Form.Item>

        <Button type="submit" fullWidth loading={loading} className="mt-2">
          Send code
        </Button>
      </Form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
