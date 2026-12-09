"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AdminCategoriesView } from "@/features/admin/AdminCategoriesView";
import { AdminOrdersView } from "@/features/admin/AdminOrdersView";
import { AdminProductsView } from "@/features/admin/AdminProductsView";

type AdminTab = "products" | "categories" | "orders";

const TAB_TITLES: Record<AdminTab, { title: string; subtitle: string }> = {
  products: {
    title: "Kelola Produk",
    subtitle: "Tambah, ubah, dan hapus produk katalog beserta stoknya.",
  },
  categories: {
    title: "Kelola Kategori",
    subtitle: "Atur kategori untuk pengelompokan dan filter produk di toko.",
  },
  orders: {
    title: "Daftar Order",
    subtitle: "Pantau seluruh pesanan masuk dan rincian item pelanggan.",
  },
};

export function AdminDashboardView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  let activeTab: AdminTab = "products";
  if (tabParam === "orders") {
    activeTab = "orders";
  } else if (tabParam === "categories") {
    activeTab = "categories";
  }

  const handleSelectTab = (tab: AdminTab) => {
    const target = tab === "products" ? pathname : `${pathname}?tab=${tab}`;
    router.replace(target, { scroll: false });
  };

  const heading = TAB_TITLES[activeTab];

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-fg">{heading.title}</h1>
          <p className="mt-1 text-sm text-fg-muted">{heading.subtitle}</p>
        </div>

        <div role="tablist" aria-label="Menu admin" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "products"}
            onClick={() => handleSelectTab("products")}
            className={`h-9 rounded-[6px] border px-4 text-sm font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none ${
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
            aria-selected={activeTab === "categories"}
            onClick={() => handleSelectTab("categories")}
            className={`h-9 rounded-[6px] border px-4 text-sm font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none ${
              activeTab === "categories"
                ? "border-accent bg-accent text-white"
                : "border-border bg-surface text-fg-muted hover:text-fg"
            }`}
          >
            Kategori
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "orders"}
            onClick={() => handleSelectTab("orders")}
            className={`h-9 rounded-[6px] border px-4 text-sm font-semibold transition-all duration-150 active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none ${
              activeTab === "orders"
                ? "border-accent bg-accent text-white"
                : "border-border bg-surface text-fg-muted hover:text-fg"
            }`}
          >
            Order
          </button>
        </div>
      </div>

      <div className="mt-6 animate-fade-up">
        {activeTab === "products" ? (
          <AdminProductsView />
        ) : activeTab === "categories" ? (
          <AdminCategoriesView />
        ) : (
          <AdminOrdersView />
        )}
      </div>
    </section>
  );
}
