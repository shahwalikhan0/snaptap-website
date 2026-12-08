import type { Metadata } from "next";
import { MainScreen } from "./app/home/components/main-screen";
import { SITE_URL, absoluteUrl } from "./utils/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      {/* Organization Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "SnapTap",
            alternateName: "Snaptap",
            url: SITE_URL,
            logo: absoluteUrl("/assets/icon.png"),
            sameAs: [
              "https://www.instagram.com/gosnaptap/",
              "https://www.linkedin.com/company/gosnaptap",
            ],
            description:
              "SnapTap turns an iPhone scan of a product into an AR experience customers open from a QR code or a link.",
          }),
        }}
      />
      {/* WebSite Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "SnapTap",
            url: SITE_URL,
            description:
              "Create and view 3D Augmented Reality product models for your business using SnapTap.",
            inLanguage: "en",
          }),
        }}
      />
      <MainScreen />
    </>
  );
}
