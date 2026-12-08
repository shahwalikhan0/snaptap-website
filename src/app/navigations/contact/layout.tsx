import { pageMetadata } from "@/app/utils/metadata";

export const metadata = pageMetadata(
  "Contact",
  "Email, call or message the SnapTap team about plans, scanning help or larger catalogues.",
  "/navigations/contact",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
