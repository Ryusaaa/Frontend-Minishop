"use client";

import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ApiError, fetchAdminOrders } from "@/lib/api";
import { formatIsoDate, formatRupiah } from "@/lib/format";
import type { Order } from "@/types/api";

export function AdminOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      setLoading(true);
      setErrorMessage(null);
      try {
        const data = await fetchAdminOrders();
        if (active) {
          setOrders(data);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(error instanceof ApiError ? error.message : "Gagal memuat daftar order.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadOrders();

    return () => {
      active = false;
    };
  }, [reloadToken]);

  if (loading) {
    return (
      <div className="space-y-3" aria-label="Memuat order admin">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (errorMessage) {
    return (
      <EmptyState
        title="Gagal memuat order"
        description={errorMessage}
        action={<Button onClick={() => setReloadToken((prev) => prev + 1)}>Coba lagi</Button>}
      />
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-8 w-8" aria-hidden="true" />}
        title="Belum ada pesanan"
        description="Pesanan yang dibuat pelanggan saat checkout akan muncul di sini."
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-fg-muted">{orders.length} pesanan tercatat</p>

      <div className="overflow-x-auto rounded-[8px] border border-border bg-surface">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted/60 text-xs font-semibold text-fg-muted">
              <th className="px-4 py-3">Nomor Order</th>
              <th className="px-4 py-3">Pemesan</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-surface-muted/30">
                <td className="px-4 py-3 font-mono font-semibold text-fg">
                  <Link href={`/admin/orders/${order.id}`} className="hover:underline">
                    {order.order_number}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-fg">{order.customer_name}</p>
                  <p className="text-xs text-fg-muted">{order.customer_email}</p>
                </td>
                <td className="px-4 py-3 text-fg-muted">{order.items.length} produk</td>
                <td className="px-4 py-3 font-mono font-semibold text-fg">
                  {formatRupiah(order.total)}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={order.status === "completed" ? "accent" : "neutral"}>
                    {order.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs text-fg-muted">
                  {formatIsoDate(order.created_at)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="inline-flex h-8 items-center rounded-[6px] border border-border bg-surface px-3 text-xs font-semibold text-fg transition-colors duration-150 hover:bg-surface-muted motion-reduce:transition-none"
                  >
                    Detail
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
