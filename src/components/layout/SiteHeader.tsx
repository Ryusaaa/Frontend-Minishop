"use client";

import { LayoutDashboard, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useOptionalCart } from "@/hooks/useCart";

export interface SiteHeaderProps {
  itemCount?: number;
  onOpenCart?: () => void;
}

export function SiteHeader({ itemCount, onOpenCart }: SiteHeaderProps) {
  const cart = useOptionalCart();
  const resolvedCount = itemCount ?? cart?.itemCount ?? 0;
  const bumpKey = cart?.bumpKey ?? 0;
  const handleOpenCart = onOpenCart ?? cart?.openDrawer;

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
          <nav aria-label="Navigasi toko" className="hidden items-center gap-4 text-sm sm:flex">
            <Link
              href="/"
              className="font-semibold text-fg transition-colors duration-150 hover:text-accent motion-reduce:transition-none"
            >
              Katalog
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-border bg-surface px-3 text-sm font-semibold text-fg transition-all duration-150 hover:border-border-strong hover:bg-surface-muted active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transform-none motion-reduce:transition-none"
          >
            <LayoutDashboard className="h-4 w-4 text-fg-muted" aria-hidden="true" />
            <span>Halaman Admin</span>
          </Link>

          <button
            type="button"
            data-cart-target="true"
            onClick={handleOpenCart}
            aria-label={`Buka keranjang (${resolvedCount} item)`}
            className="inline-flex h-9 items-center gap-2 rounded-[6px] border border-border bg-surface px-3 text-sm font-semibold text-fg transition-all duration-150 hover:border-border-strong hover:bg-surface-muted active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transform-none motion-reduce:transition-none"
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
