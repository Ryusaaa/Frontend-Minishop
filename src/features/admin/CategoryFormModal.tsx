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
      maxWidthClassName="max-w-md"
    >
      {successMessage ? (
        <div
          role="status"
          className="animate-pop-in flex flex-col items-center justify-center py-8 text-center"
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
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <p className="text-xs text-fg-muted">
            Kolom bertanda <span className="font-semibold text-danger">*</span> wajib diisi.
          </p>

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
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={errors.name}
            placeholder="Contoh: Aksesori Meja"
          />

          <div className="space-y-1">
            <Input
              id="category_slug"
              name="slug"
              label="Slug (Opsional)"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              error={errors.slug}
              placeholder={slugPlaceholder}
            />
            <p className="text-xs text-fg-muted">
              Kosongkan untuk membuat slug otomatis:{" "}
              <span className="font-mono text-fg">{slugPlaceholder}</span>
            </p>
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan Kategori"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
