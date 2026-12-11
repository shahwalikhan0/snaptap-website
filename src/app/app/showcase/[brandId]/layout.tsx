import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { API_URL, absoluteUrl } from "@/app/utils/site";
import type { ShowcasePage } from "../types";

/**
 * The tab title and the link preview carry the brand, not "Product Showcase".
 * A showcase link is mostly passed around in chats and printed as a QR code,
 * and a preview that says whose products these are is what gets it opened.
 *
 * One product is asked for, only to read the brand; the answer is cached for
 * five minutes. Any failure falls back to the generic metadata of the parent
 * layout, so a slow API can never break the page itself.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ brandId: string }>;
}): Promise<Metadata> {
  const { brandId } = await params;
  if (!/^\d+$/.test(brandId)) return {};
  try {
    const res = await fetch(`${API_URL}/product/showcase/${brandId}?page=1&limit=1`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return {};
    const data = (await res.json()) as ShowcasePage;
    const name = data.brand?.name || data.brand_name;
    if (!name) return {};
    const description =
      data.brand?.description?.trim() ||
      (await getTranslations("showcase.meta"))("brandDescription", { brand: name });
    const logo = data.brand?.logo_url;
    return {
      title: { absolute: `${name} | SnapTap` },
      description,
      alternates: { canonical: absoluteUrl(`/app/showcase/${brandId}`) },
      openGraph: {
        title: name,
        description,
        url: absoluteUrl(`/app/showcase/${brandId}`),
        ...(logo && { images: [{ url: logo }] }),
      },
    };
  } catch {
    return {};
  }
}

export default function BrandShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
