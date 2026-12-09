"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ApiError } from "@/lib/api";
import type { Category } from "@/types/api";

export interface DeleteCategoryModalProps {
  category: Category | null;
  onClose: () => void;
  onConfirm: (categoryId: number) => Promise<void>;
}

export function DeleteCategoryModal({ category, onClose, onConfirm }: DeleteCategoryModalProps) {
  const [deleting, setDeleting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!category) {
      return;
    }
    setDeleting(true);
    setErrorMessage(null);
    try {
      await onConfirm(category.id);
      onClose();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? (error.getFieldError("category") ?? error.message)
          : "Gagal menghapus kategori.";
      setErrorMessage(message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={Boolean(category)}
      onClose={onClose}
      title="Hapus Kategori"
      maxWidthClassName="max-w-md"
    >
      <div className="space-y-4">
        <p className="text-sm text-fg-muted">
          Apakah Anda yakin ingin menghapus kategori{" "}
          <span className="font-semibold text-fg">{category?.name}</span>? Kategori yang masih
          memiliki produk tidak dapat dihapus.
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
