import { pageMetadata } from "@/app/utils/metadata";

export const metadata = pageMetadata(
  "Privacy Policy",
  "What SnapTap collects, how it is used, and the choices you have.",
  "/navigations/privacy",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
