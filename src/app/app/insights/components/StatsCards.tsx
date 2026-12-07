"use client";

import { easeOut, motion } from "framer-motion";
import { Icon } from "@iconify/react";
import { BrandData } from "../types";

interface StatsCardsProps {
  brand: BrandData;
  scanUsage: number;
  productUsage: number;
}

export function StatsCards({
  brand,
  scanUsage,
  productUsage,
}: StatsCardsProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5, ease: easeOut },
    },
  };

  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Scans Card */}
      <motion.div
        variants={itemVariants}
        className="bg-surface-card rounded-card p-6 border border-surface-line shadow-card flex flex-col justify-between hover:border-surface-line-strong transition-colors"
      >
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-brand bg-brand-subtle text-brand-text flex items-center justify-center">
              <Icon icon="mdi:barcode-scan" width={22} />
            </div>
            <h5 className="font-semibold text-content">Scan Usage</h5>
          </div>
          <div className="flex items-end gap-2 mb-1">
            <h3 className="text-4xl font-bold text-content tracking-tight">
              {brand.scans_remaining}
            </h3>
            <p className="text-sm font-semibold text-content-subtle mb-1">
              / {brand.total_scans} left
            </p>
          </div>
        </div>
        <div className="mt-6">
          <div className="flex justify-between text-sm mb-2">
            <span className={scanUsage > 85 ? "font-semibold text-danger-text" : "font-semibold text-brand-text"}>
              {scanUsage.toFixed(1)}% used
            </span>
            <span className="text-content-subtle">of {brand.total_scans} scans</span>
          </div>
          <div className="h-2 w-full bg-surface-line rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-brand ${scanUsage > 85 ? "bg-danger-subtle0" : "bg-brand"}`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(scanUsage, 100)}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
        </div>
      </motion.div>

      {/* Products Card */}
      <motion.div
        variants={itemVariants}
        className="bg-surface-card rounded-card p-6 border border-surface-line shadow-card flex flex-col justify-between hover:border-surface-line-strong transition-colors"
      >
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-brand bg-brand-subtle text-brand-text flex items-center justify-center">
              <Icon icon="mdi:package-variant-closed" width={22} />
            </div>
            <h5 className="font-semibold text-content">Product Portfolio</h5>
          </div>
          <div className="flex items-baseline gap-4 mb-1">
            <div>
              <h3 className="text-4xl font-bold text-content tracking-tight">
                {brand.active_products}
              </h3>
              <p className="text-sm text-content-muted mt-0.5">Active</p>
            </div>
            <div className="w-px h-8 bg-surface-line"></div>
            <div>
              <h3 className="text-4xl font-bold text-content-disabled tracking-tight">
                {brand.in_active_products}
              </h3>
              <p className="text-sm text-content-muted mt-0.5">Inactive</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-semibold text-brand-text">
              {productUsage.toFixed(1)}% active
            </span>
            <span className="text-content-subtle">of {brand.active_products + brand.in_active_products} products</span>
          </div>
          <div className="h-2 w-full flex rounded-full overflow-hidden gap-0.5">
            <motion.div
              className="h-full bg-brand"
              initial={{ flex: 0 }}
              animate={{ flex: brand.active_products }}
              transition={{ duration: 1, delay: 0.5 }}
            />
            <motion.div
              className="h-full bg-surface-line"
              initial={{ flex: 0 }}
              animate={{ flex: brand.in_active_products }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
        </div>
      </motion.div>

      {/* Models Card */}
      <motion.div
        variants={itemVariants}
        className="bg-brand rounded-card p-6 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-brand bg-surface-card/15 text-content-on-brand flex items-center justify-center">
              <Icon icon="mdi:cube-outline" width={22} />
            </div>
            <h5 className="font-semibold text-content-on-brand">Models Generated</h5>
          </div>

          <div className="mt-8">
            <h3 className="text-5xl font-bold text-content-on-brand tracking-tight">
              {brand.total_models_generated}
            </h3>
            <p className="text-sm font-medium text-content-on-brand/70 mt-2">
              Lifetime 3D models created
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="bg-surface-card/10 border border-white/10 rounded-brand p-3 flex items-center gap-3">
            <Icon
              icon="solar:info-circle-line-duotone"
              className="text-content-on-brand/70 text-lg flex-shrink-0"
            />
            <p className="text-xs font-medium text-content-on-brand/80">
              This may also includes models that were deleted.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
