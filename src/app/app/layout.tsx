"use client";

import Navbar from "./components/navbar";
import Footer from "./components/footer";
import { usePathname, useRouter } from "next/navigation";
import { useAdmin } from "@/app/hooks/useAdminContext";
import { useEffect } from "react";
import { AdminShell } from "./components/admin/AdminShell";
import { isAdminRoute } from "./components/admin/adminNav";

// Sign-in, sign-up and password pages draw their own slim header
// (AuthLayout) instead of the marketing navbar and footer.
const AUTH_PATHS = [
  "/app/login",
  "/app/sign-up",
  "/app/forgot-password",
  "/app/reset-password",
];

// Pages that should render normally even when deactivated
const DEACTIVATED_ALLOWED_PATHS = [
  "/app/login",
  "/app/sign-up",
  "/app/reactivate",
  "/app/forgot-password",
  "/app/reset-password",
];

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const router = useRouter();
  const { Admin, isLoggedIn, isInitialized } = useAdmin();
  const isShowcase = pathname?.startsWith("/app/showcase");

  // Determine if account is deactivated or pending deletion
  const accountStatus = Admin?.account_status;
  const isDeactivated =
    isLoggedIn &&
    (accountStatus === "deactivated" || accountStatus === "pending_deletion");

  // Check if current path is allowed when deactivated
  const isAllowedPath =
    isShowcase ||
    DEACTIVATED_ALLOWED_PATHS.some((p) => pathname?.startsWith(p));

  // Redirect deactivated users to the reactivate page
  useEffect(() => {
    if (isInitialized && isDeactivated && !isAllowedPath) {
      router.replace("/app/reactivate");
    }
  }, [isInitialized, isDeactivated, isAllowedPath, router]);

  // Showcase pages render without navbar/footer
  if (isShowcase) {
    return <>{children}</>;
  }

  // If deactivated and not on an allowed path, show nothing while redirect happens
  if (isDeactivated && !isAllowedPath) {
    return null;
  }

  // If deactivated but on reactivate page, render without navbar/footer
  if (isDeactivated && pathname?.startsWith("/app/reactivate")) {
    return <>{children}</>;
  }

  if (AUTH_PATHS.some((p) => pathname?.startsWith(p))) {
    return <>{children}</>;
  }

  // Signed-in admin screens get the rail shell instead of the marketing navbar
  // and footer.
  //
  // `isInitialized` gates this, not just `isLoggedIn`: the session is read from
  // a cookie in an effect, so on the first paint `isLoggedIn` is false even for
  // a signed-in user. Deciding then would render the marketing navbar and swap
  // it for the rail a tick later — a visible flash on every admin page load.
  // Holding one frame is the cheaper trade; the page's own loading state takes
  // over immediately after.
  //
  // Once initialized and still signed out, this falls through to the marketing
  // chrome while the page redirects to /app/login — wrapping a signed-out
  // visitor in a rail with an empty account block would be worse.
  if (isAdminRoute(pathname)) {
    if (!isInitialized) return null;
    if (isLoggedIn) return <AdminShell>{children}</AdminShell>;
  }

  return (
    <div>
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
