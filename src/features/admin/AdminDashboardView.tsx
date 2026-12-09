"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AdminOrdersView } from "@/features/admin/AdminOrdersView";
import { AdminProductsView } from "@/features/admin/AdminProductsView";

type AdminTab = "products" | "orders";

export function AdminDashboardView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialTab: AdminTab = searchParams.get("tab") === "orders" ? "orders" : "products";
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    const target = tab === "orders" ? `${pathname}?tab=orders` : pathname;
    router.replace(target, { scroll: false });
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-fg">Panel Admin</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Kelola daftar produk katalog dan pantau pesanan masuk.
          </p>
        </div>

        <div role="tablist" aria-label="Menu admin" className="flex items-center gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "products"}
            onClick={() => handleSelectTab("products")}
            className={`h-9 rounded-[6px] border px-4 text-sm font-semibold transition-colors duration-150 motion-reduce:transition-none ${
              activeTab === "products"
                ? "border-accent bg-accent text-white"
                : "border-border bg-surface text-fg-muted hover:text-fg"
            }`}
          >
            Produk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "orders"}
            onClick={() => handleSelectTab("orders")}
            className={`h-9 rounded-[6px] border px-4 text-sm font-semibold transition-colors duration-150 motion-reduce:transition-none ${
              activeTab === "orders"
                ? "border-accent bg-accent text-white"
                : "border-border bg-surface text-fg-muted hover:text-fg"
            }`}
          >
            Order
          </button>
        </div>
      </div>

      <div className="mt-6">
        {activeTab === "products" ? <AdminProductsView /> : <AdminOrdersView />}
      </div>
    </section>
  );
}
