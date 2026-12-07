"use client";

import { Icon } from "@iconify/react";
import {
  MarketplaceVisual,
  MenuVisual,
  BusinessVisual,
} from "@/app/app/components/visuals/CardScenes";

export function OverviewSection() {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 md:px-12 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            One Platform. Multiple AR Solutions.
          </h2>
          <p className="text-lg text-slate-600">
            SnapTap helps businesses digitize physical products into interactive
            3D augmented reality experiences — improving customer confidence,
            reducing returns, and increasing conversions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Card 1: Marketplace */}
          <div className="group bg-white rounded-card p-6 border border-surface-line shadow-card hover:border-surface-line-strong transition-colors">
            <div className="h-48 mb-6 rounded-brand overflow-hidden border border-surface-line relative">
              <MarketplaceVisual
                title="A catalog of AR listings, and a customer viewing one of them in their own room"
                className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Icon
                icon="mdi:storefront-outline"
                className="text-snaptap-blue-dark"
                width={24}
              />
              Marketplace Platform
            </h3>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Businesses scan products → generate AR models</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Publish listings using SnapTap</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Customers visualize products in their own space</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Direct customer-to-seller contact (coming soon)</span>
              </li>
            </ul>
          </div>

          {/* Card 2: Restaurant Menu */}
          <div className="group bg-white rounded-card p-6 border border-surface-line shadow-card hover:border-surface-line-strong transition-colors">
            <div className="h-48 mb-6 rounded-brand overflow-hidden border border-surface-line relative">
              <MenuVisual
                title="A printed menu with a QR code, and the dish it links to rendered above the table"
                className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Icon
                icon="mdi:silverware-fork-knife"
                className="text-snaptap-blue-dark"
                width={24}
              />
              Restaurant Menu Virtualization
            </h3>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Convert full menu into 3D AR dishes</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Generate QR codes for printed menus</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>
                  Customers scan → view realistic dishes before ordering
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Improves engagement and ordering confidence</span>
              </li>
            </ul>
          </div>

          {/* Card 3: Business Product */}
          <div className="group bg-white rounded-card p-6 border border-surface-line shadow-card hover:border-surface-line-strong transition-colors">
            <div className="h-48 mb-6 rounded-brand overflow-hidden border border-surface-line relative">
              <BusinessVisual
                title="A product page with a View in AR button, and the model stepping out of the page"
                className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Icon
                icon="mdi:briefcase-outline"
                className="text-snaptap-blue-dark"
                width={24}
              />
              Business Product Virtualization
            </h3>
            <ul className="space-y-3 text-slate-600">
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Convert product catalogs to AR models</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>
                  Embed AR directly inside existing e-commerce websites
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>Provide QR codes for in-store and marketing usage</span>
              </li>
              <li className="flex items-start gap-2">
                <Icon
                  icon="mdi:check-circle"
                  className="text-snaptap-blue-dark mt-1 shrink-0"
                  width={18}
                />
                <span>
                  Works for furniture, retail, showrooms, and product brands
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
