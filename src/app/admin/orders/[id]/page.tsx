import { Suspense } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { AdminOrderDetailView } from "@/features/admin/AdminOrderDetailView";

export default async function AdminOrderDetailPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-4xl space-y-3 px-4 py-8 sm:px-6">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <AdminShell>
        <AdminOrderDetailView orderId={id} />
      </AdminShell>
    </Suspense>
  );
}
