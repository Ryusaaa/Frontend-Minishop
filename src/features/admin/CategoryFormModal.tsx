"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ApiError } from "@/lib/api";
import type { Category, CategoryPayload } from "@/types/api";

export interface CategoryFormModalProps {
  open: boolean;
  onClose: () => void;
  initialCategory?: Category | null;
  onSubmit: (payload: CategoryPayload, categoryId?: number) => Promise<void>;
}

interface CategoryFieldErrors {
  name?: string;
  slug?: string;
  general?: string;
}

function toSlugPreview(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CategoryFormModal({
  open,
  onClose,
  initialCategory,
  onSubmit,
}: CategoryFormModalProps) {
  const [name, setName] = useState<string>(initialCategory?.name ?? "");
  const [slug, setSlug] = useState<string>(initialCategory?.slug ?? "");
  const [errors, setErrors] = useState<CategoryFieldErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isEditing = Boolean(initialCategory);

  useEffect(() => {
    if (!successMessage) {
      return;
    }
    const timer = setTimeout(() => {
      onClose();
    }, 800);
    return () => {
      clearTimeout(timer);
    };
  }, [successMessage, onClose]);

  const clearFieldError = (field: keyof CategoryFieldErrors) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined, general: undefined } : prev));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedSlug = slug.trim();

    if (trimmedName.length < 2) {
      setErrors({ name: "Nama kategori minimal 2 karakter." });
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const payload: CategoryPayload = { name: trimmedName };
      if (trimmedSlug !== "") {
        payload.slug = trimmedSlug;
      }

      await onSubmit(payload, initialCategory?.id);
      setSuccessMessage(
        isEditing ? "Perubahan kategori berhasil disimpan" : "Kategori berhasil ditambahkan",
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({
          name: error.getFieldError("name"),
          slug: error.getFieldError("slug"),
          general: error.message,
        });
      } else {
        setErrors({ general: "Gagal menyimpan kategori." });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const slugPlaceholder = toSlugPreview(name) || "contoh-kategori";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Kategori" : "Tambah Kategori"}
      subtitle={
        isEditing
          ? "Perbarui nama atau slug kategori produk."
          : "Buat kategori baru untuk mengelompokkan produk di katalog."
      }
      maxWidthClassName="max-w-md"
      paddedBody={false}
    >
      {successMessage ? (
        <div
          role="status"
          className="animate-pop-in flex flex-col items-center justify-center px-6 py-10 text-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path d="M5 13l4 4L19 7" className="animate-draw-check" />
            </svg>
          </div>
          <p className="mt-4 text-base font-semibold text-fg">{successMessage}</p>
          <Button variant="secondary" size="sm" className="mt-5" onClick={onClose}>
            Tutup
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {errors.general ? (
              <p
                role="alert"
                className="rounded-[6px] border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
              >
                {errors.general}
              </p>
            ) : null}

            <Input
              id="category_name"
              name="name"
              label="Nama Kategori"
              required
              autoFocus
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearFieldError("name");
              }}
              error={errors.name}
              placeholder="Contoh: Aksesori Meja"
            />

            <div className="space-y-1.5">
              <Input
                id="category_slug"
                name="slug"
                label="Slug (Opsional)"
                value={slug}
                onChange={(event) => {
                  setSlug(event.target.value);
                  clearFieldError("slug");
                }}
                error={errors.slug}
                placeholder={slugPlaceholder}
              />
              <p className="text-xs text-fg-muted">
                Kosongkan untuk membuat slug otomatis:{" "}
                <span className="font-mono text-fg">{slugPlaceholder}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-border bg-surface-muted/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-fg-muted">
              Kolom bertanda <span className="font-semibold text-danger">*</span> wajib diisi.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button variant="secondary" onClick={onClose} disabled={submitting}>
                Batal
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan Kategori"}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
