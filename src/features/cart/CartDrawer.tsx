"use client";

import { ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { calculateItemSubtotal } from "@/features/cart/cartReducer";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/useToast";
import { formatRupiah } from "@/lib/format";

export function CartDrawer() {
  const { items, total, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();
  const { showToast } = useToast();

  const handleContinueCheckout = () => {
    closeDrawer();
    showToast({
      tone: "info",
      title: "Melanjutkan ke checkout",
      message: "Lengkapi data pelanggan dan konfirmasi pesanan Anda.",
    });
  };

  const footer =
    items.length > 0 ? (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-fg-muted">Total</span>
          <span className="font-mono text-base font-semibold text-fg">{formatRupiah(total)}</span>
        </div>
        <Link
          href="/checkout"
          onClick={handleContinueCheckout}
          className="inline-flex h-11 w-full items-center justify-center rounded-[6px] bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
        >
          Checkout
        </Link>
      </div>
    ) : undefined;

  return (
    <Drawer open={isDrawerOpen} onClose={closeDrawer} title="Keranjang Belanja" footer={footer}>
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-8 w-8" aria-hidden="true" />}
          title="Keranjang masih kosong"
          description="Tambahkan produk dari katalog untuk melanjutkan ke checkout."
        />
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => {
            const atMaxStock = item.quantity >= item.stock;

            return (
              <li key={item.productId} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                <Link
                  href={`/products/${item.productId}`}
                  onClick={closeDrawer}
                  className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[6px] border border-border bg-surface-muted"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        onClick={closeDrawer}
                        className="line-clamp-2 text-sm font-semibold text-fg hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 font-mono text-xs text-fg-muted">
                        {formatRupiah(item.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Hapus ${item.name}`}
                      className="rounded-[6px] p-1 text-fg-muted transition-colors duration-150 hover:bg-danger-soft hover:text-danger motion-reduce:transition-none"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <QuantityStepper
                      value={item.quantity}
                      min={1}
                      max={item.stock}
                      onChange={(nextQty) => updateQuantity(item.productId, nextQty)}
                      label={`Jumlah ${item.name}`}
                    />
                    <span className="font-mono text-sm font-semibold text-fg">
                      {formatRupiah(calculateItemSubtotal(item))}
                    </span>
                  </div>

                  {atMaxStock ? (
                    <p className="text-xs text-warning">
                      Mencapai batas stok tersedia ({item.stock}).
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Drawer>
  );
}
