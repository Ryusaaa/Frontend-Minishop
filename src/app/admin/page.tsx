import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdminDashboardView } from "@/features/admin/AdminDashboardView";

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-6xl space-y-3 px-4 py-8 sm:px-6">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-64 w-full" />
            </div>
          }
        >
          <AdminDashboardView />
        </Suspense>
      </main>
    </div>
  );
}
