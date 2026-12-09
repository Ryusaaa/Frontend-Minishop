"use client";

import { LayoutDashboard, ShoppingBag, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOptionalCart } from "@/hooks/useCart";

export interface SiteHeaderProps {
  itemCount?: number;
  onOpenCart?: () => void;
  pathname?: string;
}

export function SiteHeader({ itemCount, onOpenCart, pathname }: SiteHeaderProps) {
  const detectedPathname = usePathname();
  const currentPathname = pathname ?? detectedPathname;
  const cart = useOptionalCart();
  const resolvedCount = itemCount ?? cart?.itemCount ?? 0;
  const bumpKey = cart?.bumpKey ?? 0;
  const handleOpenCart = onOpenCart ?? cart?.openDrawer;
  const isAdminPage = Boolean(currentPathname?.startsWith("/admin"));

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            MiniShop
          </Link>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-4 text-sm sm:flex">
            <Link
              href="/"
              className={`transition-colors duration-150 motion-reduce:transition-none ${
                currentPathname === "/" ? "font-semibold text-fg" : "text-fg-muted hover:text-fg"
              }`}
            >
              Katalog
            </Link>
            <Link
              href="/admin"
              className={`transition-colors duration-150 motion-reduce:transition-none ${
                isAdminPage ? "font-semibold text-fg" : "text-fg-muted hover:text-fg"
              }`}
            >
              Admin
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={isAdminPage ? "/" : "/admin"}
            className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-border bg-surface px-3 text-sm font-semibold text-fg transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          >
            {isAdminPage ? (
              <>
                <Store className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                <span>Lihat Katalog</span>
              </>
            ) : (
              <>
                <LayoutDashboard className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                <span>Halaman Admin</span>
              </>
            )}
          </Link>

          <button
            type="button"
            data-cart-target="true"
            onClick={handleOpenCart}
            aria-label={`Buka keranjang (${resolvedCount} item)`}
            className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-border bg-surface px-3 text-sm font-semibold text-fg transition-colors duration-150 hover:border-border-strong hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          >
            <ShoppingBag className="h-4 w-4 text-fg-muted" aria-hidden="true" />
            <span className="hidden sm:inline">Keranjang</span>
            <span
              key={bumpKey}
              className={`inline-flex min-w-5 items-center justify-center rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-xs font-semibold text-accent ${
                bumpKey > 0 ? "animate-cart-bump" : ""
              }`}
            >
              {resolvedCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
