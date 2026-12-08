import type { Metadata } from "next";

/**
 * Title, description and canonical URL for one public page.
 *
 * The root layout used to set `alternates.canonical: "/"` and almost no page
 * overrode it, so Pricing, Docs and every legal page told search engines
 * they were a copy of the home page. Each public route now names itself.
 * The title gets " | SnapTap" from the root layout's template.
 */
export const pageMetadata = (title: string, description: string, path: string): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  // A child's openGraph replaces the parent's whole object, so the shared
  // fields are repeated here, including the image `app/opengraph-image.tsx`
  // generates (a file-based image is dropped once a page sets openGraph).
  openGraph: {
    title: `${title} | SnapTap`,
    description,
    url: path,
    siteName: "SnapTap",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
});
