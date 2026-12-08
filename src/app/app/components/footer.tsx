"use client";

import Image from "next/image";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { useAdmin } from "@/app/hooks/useAdminContext";
import {
  DUNS_NUMBER,
  LEGAL_BUSINESS_NAME,
  REGISTERED_ADDRESS_SHORT,
  SUPPORT_EMAIL,
} from "@/app/utils/site";
import { pageContainer } from "./marketing/SectionHeading";

const APP_STORE_URL = "https://apps.apple.com/pk/app/snaptap-admin/id6759855355";

const SOCIAL = [
  { label: "Instagram", icon: "mdi:instagram", href: "https://www.instagram.com/gosnaptap/" },
  { label: "LinkedIn", icon: "mdi:linkedin", href: "https://www.linkedin.com/company/gosnaptap" },
  { label: "Email", icon: "solar:letter-linear", href: `mailto:${SUPPORT_EMAIL}` },
];

/**
 * The site footer: a light band on the page's own surface, three columns of
 * links, and the legal entity.
 *
 * It used to be a near-black block with blurred glows, a gradient wordmark, a
 * shimmering card with an italic quote, all-caps headings and copyright, and
 * the whole thing faded in on scroll, so a quick scroll to the bottom met an
 * empty dark box (NN/g: content that animates in after scrolling slows
 * people down). The home page now ends on a brand-blue call to action, and a
 * black slab under it read as a second, heavier ending.
 *
 * The legal name and registered address stay visible site-wide: payment
 * gateway review expects them on every page, not only on the legal ones.
 */
export default function Footer() {
  const { isLoggedIn } = useAdmin();

  // The dashboard exists only behind auth; a signed-out visitor goes to sign
  // in rather than to a dead end.
  const columns = [
    {
      title: "Product",
      links: [
        { label: "How it works", href: "/app/product" },
        { label: "Pricing", href: "/app/pricing" },
        { label: "Docs", href: "/app/docs" },
        isLoggedIn
          ? { label: "Dashboard", href: "/app/inventory" }
          : { label: "Sign in", href: "/app/login" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/app/solara" },
        { label: "Contact", href: "/navigations/contact" },
        { label: "iPhone app", href: APP_STORE_URL, external: true },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Terms & Conditions", href: "/navigations/terms" },
        { label: "Privacy Policy", href: "/navigations/privacy" },
        { label: "Refunds & Cancellation", href: "/navigations/refunds" },
      ],
    },
  ];

  return (
    <footer className="w-full border-t border-surface-line bg-surface-inset text-content-muted">
      <div className={`${pageContainer} py-14 sm:py-16`}>
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-8">
          <div className="max-w-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              <Image src="/assets/icon.png" alt="" width={28} height={28} className="size-7 object-contain" />
              <span className="text-[17px] font-semibold tracking-tight text-content">SnapTap</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed">
              Scan a product with your iPhone. Your customers see it in their own
              space, from a QR code or a link.
            </p>
            <div className="mt-5 flex gap-2">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  {...(s.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                  className="flex size-9 items-center justify-center rounded-full border border-surface-line bg-surface-card text-content-muted transition-colors hover:border-surface-line-strong hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                >
                  <Icon icon={s.icon} width={18} />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-sm font-semibold text-content">{col.title}</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {"external" in l && l.external ? (
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 transition-colors hover:text-content"
                      >
                        {l.label}
                        <Icon icon="solar:arrow-right-up-linear" width={14} aria-hidden />
                      </a>
                    ) : (
                      <Link href={l.href} className="transition-colors hover:text-content">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center gap-1.5 border-t border-surface-line pt-6 text-center text-xs text-content-subtle">
          <p>
            © {new Date().getFullYear()} SnapTap, a product of {LEGAL_BUSINESS_NAME}.
          </p>
          <p>
            {/* Each part stays whole, so a phone breaks between them, not mid-address. */}
            <span className="whitespace-nowrap">{LEGAL_BUSINESS_NAME}</span>
            {" · "}
            <span className="whitespace-nowrap">D-U-N-S {DUNS_NUMBER}</span>
            {" · "}
            <span className="whitespace-nowrap">{REGISTERED_ADDRESS_SHORT}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
