"use client";

import { AdminPage } from "@/app/app/components/admin/AdminPage";
import { Skeleton } from "@/app/app/components/ui";

/** The page's shape while the first numbers load, so nothing jumps when they land. */
export function InsightsSkeleton() {
  const card = "rounded-card border border-surface-line bg-surface-card";
  return (
    <AdminPage>
      <div className="mb-8 flex items-end justify-between gap-4">
        <div className="space-y-3">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="hidden h-9 w-52 rounded-full sm:block" />
      </div>
      <div className="space-y-6">
        <div className={`${card} grid grid-cols-2 lg:grid-cols-4`}>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-3 p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))}
        </div>
        <div className={`${card} p-5`}>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-2 h-4 w-72" />
          <Skeleton className="mt-6 h-64 w-full" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className={`${card} h-80`} />
          <div className={`${card} h-80`} />
        </div>
      </div>
    </AdminPage>
  );
}
