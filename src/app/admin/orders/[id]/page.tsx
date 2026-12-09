import { SiteHeader } from "@/components/layout/SiteHeader";
import { AdminOrderDetailView } from "@/features/admin/AdminOrderDetailView";

export default async function AdminOrderDetailPage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <AdminOrderDetailView orderId={id} />
      </main>
    </div>
  );
}
