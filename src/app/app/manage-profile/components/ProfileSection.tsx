import { Form, Input, Button, FormInstance } from "antd";
import { UserOutlined, MailOutlined, UploadOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { ProfileFormValues } from "../types";
import { AdminDataType } from "@/app/app/types/admin-data";

interface ProfileSectionProps {
  form: FormInstance<ProfileFormValues>;
  passwordForm: FormInstance;
  Admin: AdminDataType;
  imageUrl: string | null;
  profileLoading: boolean;
  setIsModalVisible: (val: boolean) => void;
  handleProfileUpdate: () => void;
  isProfileModified: boolean;
  setIsProfileModified: (val: boolean) => void;
}

export function ProfileSection({
  form,
  passwordForm,
  Admin,
  imageUrl,
  profileLoading,
  setIsModalVisible,
  handleProfileUpdate,
  isProfileModified,
  setIsProfileModified,
}: ProfileSectionProps) {
  return (
    <motion.div
      key="profile"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-2xl space-y-10"
    >
      <p className="text-content-muted">
        Update your account identity and login credentials.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 p-4 sm:p-6 bg-surface-inset rounded-brand border border-surface-line">
        <div className="relative group">
          <div className="w-24 h-24 rounded-brand overflow-hidden border-4 border-surface-card shadow-card">
            <img
              src={imageUrl || "/default-profile.png"}
              className="w-full h-full object-cover"
              alt="avatar"
            />
          </div>
          <button
            onClick={() => setIsModalVisible(true)}
            className="absolute -bottom-1 -right-1 bg-brand text-content-on-brand w-8 h-8 rounded-brand flex items-center justify-center hover:scale-110 transition shadow-card ring-2 ring-surface-card"
          >
            <UploadOutlined />
          </button>
        </div>
        <div className="text-center sm:text-left">
          <h2 className="text-xl font-bold text-content">{Admin?.name}</h2>
          <p className="text-brand-text font-semibold text-sm">
            @{Admin?.username}
          </p>
        </div>
      </div>

      <Form layout="vertical" form={form} className="space-y-4" onValuesChange={() => setIsProfileModified(true)}>
        <Form.Item
          name="username"
          label={
            <div className="flex flex-col">
              <span className="font-bold text-content">Username</span>
              <span className="text-xs text-content-subtle font-normal mt-0.5">
                Will be saved as lowercase
              </span>
            </div>
          }
          rules={[
            { required: true, message: "Required" },
            { pattern: /^[^\s]+$/, message: "No spaces" },
            // Mirrors the server rule (utils/username.js). Login accepts a
            // username OR an email, so a username shaped like an address would
            // collide with somebody else's account.
            { pattern: /^[^@]*$/, message: 'Cannot contain "@"' },
          ]}
        >
          <Input
            size="large"
            prefix={<UserOutlined className="text-content-disabled" />}
            className="h-12 rounded-control border-surface-line-strong focus:border-snaptap-blue-dark hover:border-snaptap-blue-dark/50"
          />
        </Form.Item>
        <Form.Item
          name="fullName"
          label={<span className="font-bold text-content">Display Name</span>}
        >
          <Input
            size="large"
            prefix={<UserOutlined className="text-content-disabled" />}
            className="h-12 rounded-control border-surface-line-strong focus:border-snaptap-blue-dark hover:border-snaptap-blue-dark/50"
          />
        </Form.Item>
        <Form.Item
          name="email"
          label={
            <span className="font-bold text-content">Email Address</span>
          }
        >
          <Input
            size="large"
            disabled
            prefix={<MailOutlined className="text-content-disabled" />}
            className="h-12 rounded-brand"
          />
        </Form.Item>
        <Form.Item
          name="description"
          label={
            <span className="font-bold text-content">Bio / Description</span>
          }
        >
          <Input.TextArea
            rows={4}
            className="rounded-control p-4 border-surface-line-strong focus:border-snaptap-blue-dark hover:border-snaptap-blue-dark/50"
            placeholder="Briefly describe your business..."
          />
        </Form.Item>
      </Form>

      <div className="pt-6 border-t border-surface-line">
        <h3 className="text-lg font-bold text-content mb-4 flex items-center gap-2">
          <Icon icon="mdi:lock-outline" width={20} className="text-content-subtle" />
          Security Settings
        </h3>
        <Form
          layout="vertical"
          form={passwordForm}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
          onValuesChange={() => setIsProfileModified(true)}
        >
          <Form.Item
            name="oldPassword"
            label={
              <span className="font-semibold text-content-muted">
                Current Password
              </span>
            }
            className="md:col-span-2"
          >
            <Input.Password
              size="large"
              className="h-12 rounded-control border-surface-line-strong focus:border-snaptap-blue-dark hover:border-snaptap-blue-dark/50"
            />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label={
              <span className="font-semibold text-content-muted">New Password</span>
            }
          >
            <Input.Password
              size="large"
              className="h-12 rounded-control border-surface-line-strong focus:border-snaptap-blue-dark hover:border-snaptap-blue-dark/50"
            />
          </Form.Item>
          <Form.Item
            name="confirmNewPassword"
            label={
              <span className="font-semibold text-content-muted">
                Confirm Password
              </span>
            }
          >
            <Input.Password
              size="large"
              className="h-12 rounded-control border-surface-line-strong focus:border-snaptap-blue-dark hover:border-snaptap-blue-dark/50"
            />
          </Form.Item>
        </Form>
      </div>

      <Button
        type="primary"
        size="large"
        loading={profileLoading}
        disabled={!isProfileModified}
        className="h-12 px-10 rounded-full font-bold !text-content-on-brand disabled:!bg-content-disabled disabled:!text-content-muted"
        onClick={handleProfileUpdate}
      >
        Save All Changes
      </Button>
    </motion.div>
  );
}
