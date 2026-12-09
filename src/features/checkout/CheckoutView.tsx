"use client";

import { ArrowLeft, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { calculateItemSubtotal } from "@/features/cart/cartReducer";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/useToast";
import { ApiError, createOrder, fetchProducts } from "@/lib/api";
import { formatIsoDate, formatRupiah } from "@/lib/format";
import type { Order } from "@/types/api";

interface FormErrors {
  customerName?: string;
  customerEmail?: string;
  general?: string;
  itemErrors: Record<number, string>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CheckoutView() {
  const { items, total, clearCart, syncStock } = useCart();
  const { showToast } = useToast();
  const [customerName, setCustomerName] = useState<string>("");
  const [customerEmail, setCustomerEmail] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errors, setErrors] = useState<FormErrors>({ itemErrors: {} });
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  if (completedOrder) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div className="animate-pop-in rounded-[8px] border border-border bg-surface p-6 sm:p-8">
          <div className="flex items-start gap-3 border-b border-border pb-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M5 13l4 4L19 7" className="animate-draw-check" />
              </svg>
            </span>
            <div>
              <h1 className="text-xl font-semibold text-fg">Order berhasil</h1>
              <p className="mt-1 text-sm text-fg-muted">
                Terima kasih, {completedOrder.customer_name}. Pesanan Anda telah dicatat.
              </p>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 border-b border-border pb-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-fg-muted">Nomor Order</dt>
              <dd className="mt-0.5 font-mono font-semibold text-fg">
                {completedOrder.order_number}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">Status</dt>
              <dd className="mt-0.5">
                <Badge tone="accent">{completedOrder.status}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">Email</dt>
              <dd className="mt-0.5 text-fg">{completedOrder.customer_email}</dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">Tanggal</dt>
              <dd className="mt-0.5 text-fg">{formatIsoDate(completedOrder.created_at)}</dd>
            </div>
          </dl>

          <div className="mt-5">
            <h2 className="text-sm font-semibold text-fg">Ringkasan Item</h2>
            <ul className="mt-3 divide-y divide-border rounded-[6px] border border-border">
              {completedOrder.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-fg">{item.product_name}</p>
                    <p className="text-xs text-fg-muted">
                      {item.quantity} x {formatRupiah(item.unit_price)}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-fg">
                    {formatRupiah(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm font-semibold text-fg">Total Pembayaran</span>
              <span className="font-mono text-lg font-semibold text-fg">
                {formatRupiah(completedOrder.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-[6px] bg-accent px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover motion-reduce:transition-none"
            >
              Kembali ke katalog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={<ShoppingBag className="h-8 w-8" aria-hidden="true" />}
          title="Keranjang masih kosong"
          description="Pilih produk terlebih dahulu sebelum melakukan checkout."
          action={
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-[6px] bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover motion-reduce:transition-none"
            >
              Lihat katalog
            </Link>
          }
        />
      </section>
    );
  }

  const validateClient = (): FormErrors | null => {
    const nextErrors: FormErrors = { itemErrors: {} };
    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim();

    if (trimmedName.length < 2) {
      nextErrors.customerName = "Nama lengkap minimal 2 karakter.";
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.customerEmail = "Masukkan alamat email yang valid.";
    }

    if (nextErrors.customerName || nextErrors.customerEmail) {
      return nextErrors;
    }
    return null;
  };

  const syncCartWithLatestProducts = async () => {
    try {
      const latestProducts = await fetchProducts();
      const stockMap: Record<number, number> = {};
      for (const product of latestProducts) {
        stockMap[product.id] = product.stock;
      }
      syncStock(stockMap);
    } catch {
      return;
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clientErrors = validateClient();
    if (clientErrors) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    setErrors({ itemErrors: {} });

    try {
      const order = await createOrder({
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        items: items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
      });
      clearCart();
      setCompletedOrder(order);
      showToast({
        tone: "success",
        title: "Pesanan diterima",
        message: `Order ${order.order_number} berhasil dibuat.`,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        const nextItemErrors: Record<number, string> = {};
        let hasStockOrItemError = false;

        for (const [key, messages] of Object.entries(error.errors)) {
          const match = /^items\.(\d+)\.(quantity|product_id)$/.exec(key);
          if (match) {
            const index = Number(match[1]);
            const item = items[index];
            const firstMessage = messages[0];
            if (item && firstMessage) {
              nextItemErrors[item.productId] = firstMessage;
              hasStockOrItemError = true;
            }
          }
        }

        setErrors({
          customerName: error.getFieldError("customer_name"),
          customerEmail: error.getFieldError("customer_email"),
          general: error.message,
          itemErrors: nextItemErrors,
        });

        if (hasStockOrItemError || error.status === 422) {
          await syncCartWithLatestProducts();
          showToast({
            tone: "warning",
            title: "Stok disesuaikan",
            message: "Jumlah item keranjang diperbarui mengikuti stok terbaru.",
          });
        } else {
          showToast({
            tone: "error",
            title: "Checkout gagal",
            message: error.message,
          });
        }
      } else {
        setErrors({
          general: "Terjadi kesalahan saat memproses checkout.",
          itemErrors: {},
        });
        showToast({
          tone: "error",
          title: "Checkout gagal",
          message: "Terjadi kesalahan saat memproses checkout.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors duration-150 hover:text-fg motion-reduce:transition-none"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke katalog</span>
      </Link>

      <h1 className="mt-4 text-xl font-semibold tracking-tight text-fg">Checkout</h1>

      {errors.general ? (
        <div
          role="alert"
          className="mt-4 rounded-[8px] border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <p className="font-semibold">{errors.general}</p>
          {Object.keys(errors.itemErrors).length > 0 ? (
            <ul className="mt-1 list-disc pl-5 text-xs">
              {Object.entries(errors.itemErrors).map(([productId, message]) => (
                <li key={productId}>{message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-[8px] border border-border bg-surface p-6 lg:col-span-7"
        >
          <h2 className="text-base font-semibold text-fg">Data Pemesan</h2>
          <p className="text-xs text-fg-muted">
            Kolom bertanda <span className="font-semibold text-danger">*</span> wajib diisi.
          </p>

          <Input
            id="customer_name"
            name="customer_name"
            label="Nama Lengkap"
            placeholder="Contoh: Budi Santoso"
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            error={errors.customerName}
            required
          />

          <Input
            id="customer_email"
            name="customer_email"
            type="email"
            label="Alamat Email"
            placeholder="budi@example.com"
            value={customerEmail}
            onChange={(event) => setCustomerEmail(event.target.value)}
            error={errors.customerEmail}
            required
          />

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Memproses pesanan..." : "Buat Pesanan"}
          </Button>
        </form>

        <aside className="rounded-[8px] border border-border bg-surface p-6 lg:col-span-5">
          <h2 className="text-base font-semibold text-fg">Ringkasan Pesanan</h2>
          <ul className="mt-4 divide-y divide-border">
            {items.map((item) => {
              const itemError = errors.itemErrors[item.productId];
              return (
                <li key={item.productId} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-[6px] border border-border bg-surface-muted">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-fg">{item.name}</p>
                      <p className="text-xs text-fg-muted">
                        {item.quantity} x {formatRupiah(item.price)}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-fg">
                      {formatRupiah(calculateItemSubtotal(item))}
                    </span>
                  </div>
                  {itemError ? (
                    <p className="mt-1.5 text-xs text-danger" role="alert">
                      {itemError}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <span className="text-sm font-semibold text-fg">Total</span>
            <span className="font-mono text-lg font-semibold text-fg">{formatRupiah(total)}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
