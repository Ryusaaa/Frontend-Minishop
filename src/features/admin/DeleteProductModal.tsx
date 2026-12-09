"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ApiError } from "@/lib/api";
import type { Product } from "@/types/api";

export interface DeleteProductModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: (productId: number) => Promise<void>;
}

export function DeleteProductModal({ product, onClose, onConfirm }: DeleteProductModalProps) {
  const [deleting, setDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!product) {
      return;
    }
    setDeleting(true);
    setErrorMessage(null);
    try {
      await onConfirm(product.id);
      onClose();
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : "Gagal menghapus produk.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={Boolean(product)}
      onClose={onClose}
      title="Hapus Produk"
      maxWidthClassName="max-w-md"
    >
      <div className="space-y-4">
        <p className="text-sm text-fg-muted">
          Apakah Anda yakin ingin menghapus{" "}
          <span className="font-semibold text-fg">{product?.name}</span>? Riwayat order yang sudah
          ada akan tetap tersimpan.
        </p>

        {errorMessage ? (
          <p
            role="alert"
            className="rounded-[6px] border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
          >
            {errorMessage}
          </p>
        ) : null}

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="secondary" onClick={onClose} disabled={deleting}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleConfirm} disabled={deleting}>
            {deleting ? "Menghapus..." : "Hapus"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
