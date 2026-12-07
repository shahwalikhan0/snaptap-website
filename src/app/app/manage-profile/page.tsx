"use client";

import { useState, useEffect } from "react";
import { Form, Input, Button, Upload, Modal } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { RcFile } from "antd/es/upload";
import { useAdmin } from "../../hooks/useAdminContext";
import { ProfileFormValues, BrandDetailFormValues, SectionKey } from "./types";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";
import { ProfileSection } from "./components/ProfileSection";
import { BrandSection } from "./components/BrandSection";
import { PageHeader, SegmentedControl, type SegmentedItem } from "@/app/app/components/ui";
import {
  fetchBrandDetail,
  updateProfile,
  updateBrandDetail,
  deactivateAccount,
  deleteAccount,
  getApiErrorMessage,
} from "./services/profileApi";
import { AdminDataType } from "@/app/app/types/admin-data";
import { BrandDataType } from "@/app/app/types/brand-data";
import { AdminPage } from "@/app/app/components/admin/AdminPage";

const PROFILE_TABS: SegmentedItem<SectionKey>[] = [
  { id: "profile", label: "Manage Profile", icon: "mdi:account-box-outline" },
  { id: "brand", label: "Edit Brand Info", icon: "mdi:store-edit-outline" },
];

const ManageProfilePage = () => {
  const router = useRouter();
  const { isLoggedIn, Admin, Brand, token, logout, setAdmin, setBrand, isInitialized } = useAdmin();
  const [form] = Form.useForm<ProfileFormValues>();
  const [passwordForm] = Form.useForm();
  const [brandForm] = Form.useForm<BrandDetailFormValues>();
  const [activeSection, setActiveSection] = useState<SectionKey>("profile");
  const [imageUrl, setImageUrl] = useState<string | null>(
    Admin?.image_url || null,
  );
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [brandLoading, setBrandLoading] = useState(false);
  const [isProfileModified, setIsProfileModified] = useState(false);
  const [isBrandModified, setIsBrandModified] = useState(false);

  // Account Management States
  const [isDeactivateModalVisible, setIsDeactivateModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deactivating, setDeactivating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isLoggedIn) {
      toast.error("Please log in to manage your profile.");
      router.push(`/app/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (Admin) {
      form.setFieldsValue({
        username: Admin.username,
        email: Admin.email,
        fullName: Admin.name,
        description: Admin.description || "",
      });
      setImageUrl(Admin.image_url || null);
    }

    if (Brand) {
      brandForm.setFieldsValue({
        website_url: Brand.website_url || "",
        category: Brand.category || "",
        phone: Brand.phone || "",
        country: Brand.country || undefined,
        location: Brand.location || "",
        subscribed_package_id: Brand.subscribed_package_id,
      });
    } else if (Admin?.id) {
      // If brand data is missing, fetch from API
      const fetchBrandData = async () => {
        try {
          const data = await fetchBrandDetail();

          if (data) {
            const locationParts = (data.location || "")
              .split(",")
              .map((p: string) => p.trim());

            brandForm.setFieldsValue({
              website_url: data.website_url || "",
              category: data.category || "",
              phone: data.phone || "",
              country: data.country || undefined,
              location:
                locationParts.length >= 2
                  ? `${locationParts[0]}, ${locationParts[1]}`
                  : data.location || "",
              subscribed_package_id: data.subscribed_package_id,
            });
          }
        } catch (error) {
          console.error("Error fetching brand details:", error);
        }
      };

      fetchBrandData();
    }
  }, [Admin, Brand, form, brandForm, isLoggedIn, isInitialized, router]);

  const handleImageUpload = (file: RcFile) => {
    const isImage = file.type.startsWith("image/");
    if (!isImage) {
      toast.error("You can only upload image files!");
      return Upload.LIST_IGNORE;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result as string);
      setIsProfileModified(true);
      setIsModalVisible(false);
    };
    reader.readAsDataURL(file);
    return false;
  };

  const handleProfileUpdate = async () => {
    setProfileLoading(true);
    try {
      const profileValues = form.getFieldsValue();
      const passwordValues = passwordForm.getFieldsValue();
      const { oldPassword, newPassword, confirmNewPassword } = passwordValues;

      if (newPassword && newPassword !== confirmNewPassword) {
        toast.error("Passwords do not match.");
        return;
      }

      const payload = {
        name: profileValues.fullName,
        username: profileValues.username || Admin?.username,
        description: profileValues.description,
        image_url: imageUrl,
        password: newPassword || null,
        oldPassword: oldPassword || null,
      };

      const responseData = await updateProfile(payload);

      if (responseData?.error) {
        toast.error(responseData.error);
        return;
      }

      if (responseData?.data) {
        setAdmin({ ...Admin, ...responseData.data } as AdminDataType);
        setIsProfileModified(false);
      }

      toast.success("Profile updated successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleBrandUpdate = async () => {
    setBrandLoading(true);
    try {
      const brandValues = brandForm.getFieldsValue();
      const payload = {
        website_url: brandValues.website_url || "",
        category: brandValues.category || "",
        phone: brandValues.phone || "",
        location: brandValues.location?.trim() || "",
        subscribed_package_id: brandValues.subscribed_package_id,
      };

      const responseData = await updateBrandDetail(payload);

      if (responseData?.error) {
        toast.error(responseData.error);
        return;
      }

      if (responseData?.data) {
        setBrand({ ...Brand, ...responseData.data } as BrandDataType);
        setIsBrandModified(false);
      }

      toast.success("Brand details updated successfully");
    } catch (error) {
      toast.error("Failed to update brand details.");
    } finally {
      setBrandLoading(false);
    }
  };

  const handleDeactivateAccount = async () => {
    setDeactivating(true);
    try {
      const responseData = await deactivateAccount();
      if (responseData?.success) {
        toast.success(responseData.message);
        if (responseData.warning) {
          toast.info(responseData.warning, { autoClose: 10000 });
        }
        setIsDeactivateModalVisible(false);
        // Logout via Context to clean up all storage and redirect
        setTimeout(() => logout(), 3000);
      }
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, "Failed to deactivate account."));
    } finally {
      setDeactivating(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast.error("Password is required to delete your account.");
      return;
    }
    setDeleting(true);
    try {
      const responseData = await deleteAccount({ password: deletePassword });
      if (responseData?.success) {
        toast.success(responseData.message, { autoClose: 10000 });
        setIsDeleteModalVisible(false);
        setTimeout(() => logout(), 4000);
      }
    } catch (err: unknown) {
      console.error(err);
      toast.error(getApiErrorMessage(err, "Failed to delete account."));
    } finally {
      setDeleting(false);
    }
  };

  if (!Admin) return null;

  return (
    <>
      <AdminPage>
        <PageHeader title="Manage Profile" />

        {/* Section tabs, not a second rail — the app rail is the only rail.
            The showcase link moved to the rail's account block, where every
            other outbound destination now lives. */}
        <SegmentedControl
          items={PROFILE_TABS}
          value={activeSection}
          onChange={setActiveSection}
          ariaLabel="Profile sections"
          className="mb-8"
        />

        {/* Forms read best at a line length, not the full frame. Left-aligned,
            so the page keeps the same left edge as every other one. */}
        <div className="max-w-3xl">
          <AnimatePresence mode="wait">
            {activeSection === "profile" ? (
              <ProfileSection
                form={form}
                passwordForm={passwordForm}
                Admin={Admin}
                imageUrl={imageUrl}
                profileLoading={profileLoading}
                setIsModalVisible={setIsModalVisible}
                handleProfileUpdate={handleProfileUpdate}
                isProfileModified={isProfileModified}
                setIsProfileModified={setIsProfileModified}
              />
            ) : (
              <BrandSection
                brandForm={brandForm}
                brandLoading={brandLoading}
                handleBrandUpdate={handleBrandUpdate}
                isBrandModified={isBrandModified}
                setIsBrandModified={setIsBrandModified}
                setIsDeactivateModalVisible={setIsDeactivateModalVisible}
                setIsDeleteModalVisible={setIsDeleteModalVisible}
              />
            )}
          </AnimatePresence>
        </div>
      </AdminPage>

      <Modal
        title={<span className="text-lg font-bold">Update Profile Image</span>}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        centered
        
      >
        <div className="p-6 text-center">
          <Upload beforeUpload={handleImageUpload} showUploadList={false} accept="image/*">
            <div className="w-full py-12 bg-surface-inset border-2 border-dashed border-surface-line rounded-brand cursor-pointer hover:bg-surface-inset transition">
              <UploadOutlined className="text-3xl text-brand-text mb-3" />
              <p className="text-content-muted font-medium">
                Click here to upload your photo
              </p>
              <p className="text-content-subtle text-xs">
                JPG, PNG or WEBP formats only
              </p>
            </div>
          </Upload>
        </div>
      </Modal>

      {/* Deactivate Modal */}
      <Modal
        title={<span className="text-lg font-bold text-warning-text">Deactivate Account</span>}
        open={isDeactivateModalVisible}
        onCancel={() => setIsDeactivateModalVisible(false)}
        footer={null}
        centered
        
      >
        <div className="p-2">
          <div className="bg-warning-subtle border border-warning-line rounded-brand p-4 mb-6">
            <h4 className="font-bold text-warning-text mb-2 flex items-center gap-2">
              <Icon icon="mdi:pause-circle-outline" width={20} />
              What happens when you deactivate?
            </h4>
            <ul className="text-sm text-warning-text space-y-2 list-disc pl-5">
              <li>Your profile and products will be hidden from all users.</li>
              <li>Your active subscription will be automatically cancelled and you will not be billed.</li>
              <li>You can reactivate simply by logging back in within <strong className="font-bold">6 months</strong>.</li>
              <li>After 6 months, your account and data will be <strong className="font-bold">permanently deleted</strong>.</li>
            </ul>
          </div>
          
          <p className="text-content-muted mb-6 font-medium">
            Are you sure you want to proceed with deactivation?
          </p>

          <div className="flex gap-3">
            <Button
              className="flex-1 h-12 rounded-full font-bold border-surface-line"
              onClick={() => setIsDeactivateModalVisible(false)}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              className="flex-1 h-12 rounded-full font-bold !bg-warning-subtle0 hover:!bg-warning border-none"
              loading={deactivating}
              onClick={handleDeactivateAccount}
            >
              Yes, Deactivate
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        title={<span className="text-lg font-bold text-danger-text">Delete Account</span>}
        open={isDeleteModalVisible}
        onCancel={() => {
          setIsDeleteModalVisible(false);
          setDeletePassword("");
        }}
        footer={null}
        centered
        
      >
        <div className="p-2">
          <div className="bg-danger-subtle border border-danger-line rounded-brand p-4 mb-6">
            <h4 className="font-bold text-danger-text mb-2 flex items-center gap-2">
              <Icon icon="mdi:delete-alert-outline" width={20} />
              This action represents permanent deletion
            </h4>
            <p className="text-sm text-danger-text leading-relaxed">
              Once initiated, your account will be scheduled for deletion in <strong className="font-bold">30 days</strong>. 
              After 30 days, your brand profile, 3D models, active subscriptions, and user engagement metrics will be <strong className="font-bold">deleted forever</strong> without any possibility of recovery.
            </p>
          </div>

          <Form layout="vertical">
            <Form.Item label={<span className="font-bold text-content">Enter Password to Confirm Deletion</span>} required>
              <Input.Password
                size="large"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="h-12 rounded-control border-surface-line-strong focus:border-danger hover:border-danger/50"
                placeholder="Your password"
                autoComplete="new-password"
              />
            </Form.Item>
            <div className="flex gap-3 mt-2">
              <Button
                className="flex-1 h-12 rounded-full font-bold border-surface-line"
                onClick={() => {
                  setIsDeleteModalVisible(false);
                  setDeletePassword("");
                }}
              >
                Cancel
              </Button>
              <Button
                danger
                type="primary"
                className="flex-[2] h-12 rounded-full font-bold"
                loading={deleting}
                disabled={!deletePassword}
                onClick={handleDeleteAccount}
              >
                Schedule Deletion (30 Days)
              </Button>
            </div>
          </Form>
        </div>
      </Modal>
    </>
  );
};

export default ManageProfilePage;
