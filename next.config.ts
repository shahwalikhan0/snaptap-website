import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Language is a cookie read in src/i18n/request.ts — no locale in the URL.
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default withNextIntl(nextConfig);
