"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import { useAdmin } from "@/app/hooks/useAdminContext";

import Navbar from "../../components/navbar";
import Footer from "../../components/footer";

import { HeroSection } from "./HeroSection";
import { StepsSection } from "./StepsSection";
import { LifecycleStory } from "./story/LifecycleStory";
import { UseCasesSection } from "./UseCasesSection";
import { FeaturesSection } from "./FeaturesSection";
import { TrySection } from "./TrySection";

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
 *
 * The page now OPENS with LifecycleStory: hero, how it works, who it's for
 * and features, told as one scroll-scrubbed story, ending where "Try it
 * yourself" begins. It scrolls natively (a sticky stage, never scrolljacked),
 * its rail jumps between chapters and it has a skip link. The page ends at
 * "Try it yourself": the story's last chapter already carries both actions,
 * so the closing call-to-action and the FAQ were dropped from here.
 *
 * Anyone who asks for reduced motion gets the static sections it replaced —
 * HeroSection, StepsSection, UseCasesSection, FeaturesSection — which carry
 * the same content without the animation.
 */
export const MainScreen = () => {
  const router = useRouter();
  const { isLoggedIn } = useAdmin();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (isLoggedIn) {
      router.push("/app/inventory");
    }
  }, [isLoggedIn, router]);

  return (
    <div className="min-h-screen w-full bg-surface-card text-content">
      <Navbar />

      <main>
        {reduceMotion ? (
          <>
            <HeroSection />
            <StepsSection />
            <UseCasesSection />
            <FeaturesSection />
          </>
        ) : (
          <LifecycleStory />
        )}
        <TrySection />
      </main>

      <Footer />
    </div>
  );
};
