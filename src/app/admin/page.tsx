import { SiteHeader } from "@/components/layout/SiteHeader";
import { AdminDashboardView } from "@/features/admin/AdminDashboardView";

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <AdminDashboardView />
      </main>
    </div>
  );
}
