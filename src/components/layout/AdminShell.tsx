"use client";

import { ClipboardList, Package, Store, Tag } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";

export interface AdminShellProps {
  children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const isOrdersActive = Boolean(pathname?.startsWith("/admin/orders")) || tabParam === "orders";
  const isCategoriesActive = !isOrdersActive && tabParam === "categories";
  const isProductsActive = !isOrdersActive && !isCategoriesActive;

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-border bg-surface md:sticky md:top-0 md:flex md:h-screen">
        <div>
          <div className="flex h-14 items-center justify-between border-b border-border px-5">
            <Link
              href="/admin"
              className="text-base font-semibold tracking-tight text-fg focus-visible:outline-2 focus-visible:outline-accent"
            >
              MiniShop
            </Link>
            <Badge tone="accent">Admin</Badge>
          </div>

          <nav aria-label="Sidebar admin" className="space-y-1 p-3">
            <Link
              href="/admin"
              className={`flex h-10 items-center gap-2.5 rounded-[6px] px-3 text-sm font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                isProductsActive
                  ? "bg-accent-soft text-accent"
                  : "text-fg-muted hover:bg-surface-muted hover:text-fg"
              }`}
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              <span>Produk</span>
            </Link>
            <Link
              href="/admin?tab=categories"
              className={`flex h-10 items-center gap-2.5 rounded-[6px] px-3 text-sm font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                isCategoriesActive
                  ? "bg-accent-soft text-accent"
                  : "text-fg-muted hover:bg-surface-muted hover:text-fg"
              }`}
            >
              <Tag className="h-4 w-4" aria-hidden="true" />
              <span>Kategori</span>
            </Link>
            <Link
              href="/admin?tab=orders"
              className={`flex h-10 items-center gap-2.5 rounded-[6px] px-3 text-sm font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                isOrdersActive
                  ? "bg-accent-soft text-accent"
                  : "text-fg-muted hover:bg-surface-muted hover:text-fg"
              }`}
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              <span>Order</span>
            </Link>
          </nav>
        </div>

        <div className="border-t border-border p-3">
          <Link
            href="/"
            className="flex h-10 w-full items-center justify-center gap-2 rounded-[6px] border border-border bg-surface px-3 text-sm font-semibold text-fg transition-all duration-150 hover:border-border-strong hover:bg-surface-muted active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transform-none motion-reduce:transition-none"
          >
            <Store className="h-4 w-4 text-fg-muted" aria-hidden="true" />
            <span>Kembali ke Toko</span>
          </Link>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-border bg-surface md:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold tracking-tight text-fg">MiniShop</span>
            <Badge tone="accent">Admin</Badge>
          </div>
          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1.5 rounded-[6px] border border-border bg-surface px-2.5 text-xs font-semibold text-fg hover:bg-surface-muted"
          >
            <Store className="h-3.5 w-3.5 text-fg-muted" aria-hidden="true" />
            <span>Kembali ke Toko</span>
          </Link>
        </div>
        <nav aria-label="Navigasi admin mobile" className="flex border-t border-border px-4">
          <Link
            href="/admin"
            className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-semibold ${
              isProductsActive ? "border-accent text-accent" : "border-transparent text-fg-muted"
            }`}
          >
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Produk</span>
          </Link>
          <Link
            href="/admin?tab=categories"
            className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-semibold ${
              isCategoriesActive ? "border-accent text-accent" : "border-transparent text-fg-muted"
            }`}
          >
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kategori</span>
          </Link>
          <Link
            href="/admin?tab=orders"
            className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-semibold ${
              isOrdersActive ? "border-accent text-accent" : "border-transparent text-fg-muted"
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Order</span>
          </Link>
        </nav>
      </header>

      <main className="min-w-0 flex-1 bg-bg">{children}</main>
    </div>
  );
}
