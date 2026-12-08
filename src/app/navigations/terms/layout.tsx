import { pageMetadata } from "@/app/utils/metadata";

export const metadata = pageMetadata(
  "Terms & Conditions",
  "The terms that govern use of SnapTap and its subscriptions.",
  "/navigations/terms",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
