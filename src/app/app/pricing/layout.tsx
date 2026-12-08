import { pageMetadata } from "@/app/utils/metadata";

export const metadata = pageMetadata(
  "Pricing",
  "Plans priced by the products you keep in AR, each with views included and a 7-day free trial. No card required to start.",
  "/app/pricing",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
