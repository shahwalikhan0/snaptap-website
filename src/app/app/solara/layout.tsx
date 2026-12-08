import { pageMetadata } from "@/app/utils/metadata";

export const metadata = pageMetadata(
  "About",
  "Solara builds SnapTap, which turns an iPhone scan of a product into an AR experience customers open from a QR code or a link.",
  "/app/solara",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
