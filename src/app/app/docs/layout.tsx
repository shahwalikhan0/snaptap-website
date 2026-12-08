import { pageMetadata } from "@/app/utils/metadata";

export const metadata = pageMetadata(
  "Docs",
  "How to scan products with the SnapTap iPhone app, manage them from the dashboard, and share them in AR with a QR code, a link or an embed.",
  "/app/docs",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
