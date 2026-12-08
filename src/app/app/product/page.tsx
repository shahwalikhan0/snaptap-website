import type { Metadata } from "next";
import { pageMetadata } from "@/app/utils/metadata";

import { ClosingCtaSection } from "../components/marketing/ClosingCtaSection";
import { ProductHero } from "./components/ProductHero";
import { CaptureSection } from "./components/CaptureSection";
import { ManageSection } from "./components/ManageSection";
import { ShareSection } from "./components/ShareSection";
import { CustomerSection } from "./components/CustomerSection";
import { RequirementsSection } from "./components/RequirementsSection";
import { PricingOverview } from "./components/PricingOverview";

export const metadata: Metadata = pageMetadata(
  "How it works",
  "Scan products with the SnapTap iPhone app, manage them from one dashboard, and share them with a QR code, a link or an embed. Customers open them in AR on iPhone and Android with nothing to install.",
  "/app/product",
);

/**
 * The product tour. The home page answers "what is it and is it for me";
 * this page answers "what exactly do I get", in the order a product moves
 * through SnapTap: capture → manage → share → the customer. Use cases and the
 * FAQ live on the home page and aren't repeated here.
 */
export default function Page() {
  return (
    <div className="w-full bg-surface-card text-content">
      <ProductHero />
      <CaptureSection />
      <ManageSection />
      <ShareSection />
      <CustomerSection />
      <RequirementsSection />
      <PricingOverview />
      <div className="pt-20 sm:pt-24">
        <ClosingCtaSection />
      </div>
    </div>
  );
}
