"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { toast } from "@/app/utils/toast";
import { useTranslations } from "next-intl";

import {
  fetchProductDetail,
  updateProduct,
  deleteProduct,
} from "../services/inventoryApi";
import type { Product } from "../types";

import { ProductDetailCard, ProductDetailSkeleton } from "./components/ProductDetailCard";
import { EditProductDrawer, type ProductDraft } from "./components/EditProductDrawer";
import { DeleteConfirmModal } from "./components/DeleteConfirmModal";
import { QRCodeModal } from "./components/QRCodeModal";
import { AdminPage } from "@/app/app/components/admin/AdminPage";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isLoggedIn, Admin, isInitialized } = useAdmin();
  const t = useTranslations("inventory.detail.toast");

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isInitialized) return;

    if (!isLoggedIn) {
      toast.error(t("loginRequired"));
      router.push(
        `/app/login?redirect=${encodeURIComponent(window.location.pathname)}`,
      );
      return;
    }
    const fetchProduct = async () => {
      try {
        const res = await fetchProductDetail(id as string);

        const row = res.data?.data;
        if (!row || Number(row.brand_id) !== Number(Admin?.id)) {
          toast.error(t("notFound"));
          router.push("/app/inventory");
          return;
        }
        setProduct(row);
      } catch (err: unknown) {
        console.error("Failed to load product", err);

        // Check for network/server errors
        if (axios.isAxiosError(err)) {
          if (
            err.code === "ERR_NETWORK" ||
            err.message?.includes("Network Error")
          ) {
            toast.error(t("serverDown"));
          } else if (!err.response) {
            toast.error(t("unreachable"));
          } else if (err.response?.status === 404) {
            toast.error(t("notFound"));
            router.push("/app/inventory");
          } else {
            toast.error(t("loadFailed"));
          }
        } else {
          toast.error(t("loadFailed"));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t is stable per language
  }, [id, isInitialized, isLoggedIn, Admin, router]);

  /** Server error text if it sent one (e.g. a duplicate name), else ours. */
  const errorMessage = (err: unknown, fallback: string) =>
    axios.isAxiosError(err) && typeof err.response?.data?.error === "string"
      ? err.response.data.error
      : fallback;

  const handleUpdate = async (draft: ProductDraft) => {
    if (Number(Admin?.id) !== Number(product?.brand_id)) {
      toast.error(t("notAuthorizedUpdate"));
      return;
    }
    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append("name", draft.name);
      formData.append("price", draft.price);
      formData.append("category", draft.category);
      formData.append("description", draft.description);
      formData.append("is_active", String(draft.is_active));
      // Only a newly picked file. The old code also appended the upload
      // widget's state object under "image", which arrived as the text
      // "[object Object]".
      if (draft.image) formData.append("image", draft.image);

      const response = await updateProduct(id as string, formData);
      // The update response is the bare product row; keep the currency the
      // detail response attached.
      if (response.data?.data) {
        setProduct((prev) => ({ ...response.data.data, currency: prev?.currency }));
      }
      setEditing(false);
      toast.success(t("updated"));
    } catch (err: unknown) {
      console.error("Product update failed", err);
      // This used to fail silently: the drawer just stayed open.
      toast.error(errorMessage(err, t("saveFailed")));
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (Number(Admin?.id) !== Number(product?.brand_id)) {
        toast.error(t("notAuthorizedDelete"));
        return;
      }
      await deleteProduct(id as string);
      toast.success(t("deleted"));
      router.push("/app/inventory");
    } catch (err: unknown) {
      console.error("Product delete failed", err);
      toast.error(errorMessage(err, t("deleteFailed")));
    } finally {
      setDeleting(false);
    }
  };

  const confirmDelete = () => {
    setShowDeleteConfirm(true);
  };

  const handleDownloadQR = async () => {
    if (!product?.qr_code_url) {
      toast.error(t("qrNotReady"));
      return;
    }

    try {
      const response = await fetch(product?.qr_code_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${product.name}-qr-code.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download QR code", error);
      toast.error(t("qrDownloadFailed"));
    }
  };

  const handleCopyUrl = () => {
    if (product?.model_url) {
      navigator.clipboard
        .writeText(product.model_url)
        .then(() => toast.success(t("urlCopied")))
        .catch(() => toast.error(t("copyFailed")));
    } else {
      toast.error(t("urlUnavailable"));
    }
  };

  if (loading || !product) {
    return (
      <AdminPage>
        <ProductDetailSkeleton />
      </AdminPage>
    );
  }

  return (
    <AdminPage>
        <DeleteConfirmModal
          visible={showDeleteConfirm}
          onCancel={() => setShowDeleteConfirm(false)}
          onConfirm={() => {
            setShowDeleteConfirm(false);
            handleDelete();
          }}
          deleting={deleting}
        />

        <ProductDetailCard
          product={product}
          onEdit={() => setEditing(true)}
          onViewQR={() => setShowQRModal(true)}
          onDownloadQR={handleDownloadQR}
          onCopyUrl={handleCopyUrl}
          onDelete={confirmDelete}
          deleting={deleting}
        />

        <EditProductDrawer
          open={editing}
          product={product}
          saving={updating}
          onClose={() => setEditing(false)}
          onSave={handleUpdate}
        />

        <QRCodeModal
          visible={showQRModal}
          onCancel={() => setShowQRModal(false)}
          onDownload={handleDownloadQR}
          productName={product?.name || ""}
          qrCodeUrl={product?.qr_code_url}
        />
    </AdminPage>
  );
}
