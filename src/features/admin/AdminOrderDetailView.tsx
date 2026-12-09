"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ApiError, fetchAdminOrder } from "@/lib/api";
import { formatIsoDate, formatRupiah } from "@/lib/format";
import type { Order } from "@/types/api";

export interface AdminOrderDetailViewProps {
  orderId: string;
}

export function AdminOrderDetailView({ orderId }: AdminOrderDetailViewProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      setLoading(true);
      setErrorMessage(null);
      setErrorStatus(null);
      try {
        const data = await fetchAdminOrder(orderId);
        if (active) {
          setOrder(data);
        }
      } catch (error) {
        if (active) {
          if (error instanceof ApiError) {
            setErrorStatus(error.status);
            setErrorMessage(error.message);
          } else {
            setErrorStatus(500);
            setErrorMessage("Gagal memuat detail order.");
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadOrder();

    return () => {
      active = false;
    };
  }, [orderId, reloadToken]);

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-4 h-64 w-full" />
      </section>
    );
  }

  if (errorMessage || !order) {
    const isNotFound = errorStatus === 404;

    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <EmptyState
          title={isNotFound ? "Order tidak ditemukan" : "Gagal memuat order"}
          description={errorMessage ?? "Data order tidak tersedia."}
          action={
            <div className="flex items-center gap-3">
              {!isNotFound ? (
                <Button onClick={() => setReloadToken((prev) => prev + 1)}>Coba lagi</Button>
              ) : null}
              <Link
                href="/admin?tab=orders"
                className="inline-flex h-10 items-center rounded-[6px] border border-border bg-surface px-4 text-sm font-semibold text-fg hover:bg-surface-muted"
              >
                Kembali ke daftar order
              </Link>
            </div>
          }
        />
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/admin?tab=orders"
        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors duration-150 hover:text-fg motion-reduce:transition-none"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke daftar order</span>
      </Link>

      <div className="mt-4 rounded-[8px] border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="text-xs text-fg-muted">Detail Order</p>
            <h1 className="mt-0.5 font-mono text-xl font-semibold text-fg">{order.order_number}</h1>
          </div>
          <Badge tone={order.status === "completed" ? "accent" : "neutral"}>{order.status}</Badge>
        </div>

        <dl className="mt-4 grid gap-4 border-b border-border pb-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-fg-muted">Nama Pemesan</dt>
            <dd className="mt-0.5 font-semibold text-fg">{order.customer_name}</dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Email</dt>
            <dd className="mt-0.5 text-fg">{order.customer_email}</dd>
          </div>
          <div>
            <dt className="text-xs text-fg-muted">Tanggal Order</dt>
            <dd className="mt-0.5 text-fg">{formatIsoDate(order.created_at)}</dd>
          </div>
        </dl>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs font-semibold text-fg-muted">
                <th className="py-2.5 pr-4">Produk</th>
                <th className="px-4 py-2.5">Harga Satuan</th>
                <th className="px-4 py-2.5">Jumlah</th>
                <th className="py-2.5 pl-4 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4 font-semibold text-fg">{item.product_name}</td>
                  <td className="px-4 py-3 font-mono text-fg-muted">
                    {formatRupiah(item.unit_price)}
                  </td>
                  <td className="px-4 py-3 font-mono text-fg">{item.quantity}</td>
                  <td className="py-3 pl-4 text-right font-mono font-semibold text-fg">
                    {formatRupiah(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm font-semibold text-fg">Total</span>
          <span className="font-mono text-lg font-semibold text-fg">
            {formatRupiah(order.total)}
          </span>
        </div>
      </div>
    </section>
  );
}
