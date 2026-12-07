"use client";

import { SpinnerBlock } from "@/app/app/components/ui";
import { AdminPage } from "@/app/app/components/admin/AdminPage";
import { usePathname } from "next/navigation";
import { isAdminRoute } from "@/app/app/components/admin/adminNav";

/**
 * Shown by Next while the next /app/* route loads — on a sidebar click,
 * before the new page's code has arrived.
 *
 * It renders in the page's place, inside the layout, not over it. It used to
 * be a `fixed inset-0 z-[9999]` blurred overlay ("Syncing Assets"), so every
 * navigation in the signed-in portal blanked the whole window, sidebar
 * included — for seconds at a time in development, where routes compile on
 * first visit. The shell (layout.tsx → AdminShell) stays mounted through a
 * route change; only this content area waits.
 */
export default function Loading() {
  const pathname = usePathname();

  if (isAdminRoute(pathname)) {
    return (
      <AdminPage>
        <SpinnerBlock className="min-h-[60vh]" />
      </AdminPage>
    );
  }

  // Sign-in, sign-up and the other public /app pages: the marketing navbar
  // stays, the space below it waits.
  return <SpinnerBlock className="min-h-[70vh]" />;
}
