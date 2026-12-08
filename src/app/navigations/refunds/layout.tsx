import { pageMetadata } from "@/app/utils/metadata";

export const metadata = pageMetadata(
  "Refund & Cancellation Policy",
  "How cancelling a SnapTap subscription works, and when refunds apply.",
  "/navigations/refunds",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
