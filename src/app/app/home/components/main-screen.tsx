"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/app/hooks/useAdminContext";

import Navbar from "../../components/navbar";
import Footer from "../../components/footer";

import { HeroSection } from "./HeroSection";
import { StepsSection } from "./StepsSection";
import { UseCasesSection } from "./UseCasesSection";
import { FeaturesSection } from "./FeaturesSection";
import { TrySection } from "./TrySection";
import { FaqSection } from "./FaqSection";
import { ClosingCtaSection } from "../../components/marketing/ClosingCtaSection";

/**
 * The public home page. One story, told once, in the order a visitor asks
 * their questions: what is it (hero) → how does it work → is it for me →
 * what exactly do I get → can I see it → what about… → start.
 *
 * It was seven sections that each restated the feature list: capabilities,
 * use cases, "who benefits" (sellers and buyers), "remove guesswork",
 * a four-step how-it-works and a three-step scroll-pinned slider. QR codes,
 * embedding and analytics were each described three times, and the slider
 * held the screen for 3.6 viewport heights. See DESIGN_SYSTEM.md § Home page.
 */
export const MainScreen = () => {
  const router = useRouter();
  const { isLoggedIn } = useAdmin();

  useEffect(() => {
    if (isLoggedIn) {
      router.push("/app/inventory");
    }
  }, [isLoggedIn, router]);

  return (
    <div className="min-h-screen w-full bg-surface-card text-content">
      <Navbar />

      <main>
        <HeroSection />
        <StepsSection />
        <UseCasesSection />
        <FeaturesSection />
        <TrySection />
        <FaqSection />
        <ClosingCtaSection />
      </main>

      <Footer />
    </div>
  );
};
