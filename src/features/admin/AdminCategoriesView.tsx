"use client";

import { Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { CategoryFormModal } from "@/features/admin/CategoryFormModal";
import { DeleteCategoryModal } from "@/features/admin/DeleteCategoryModal";
import { useToast } from "@/hooks/useToast";
import {
  ApiError,
  createAdminCategory,
  deleteAdminCategory,
  fetchCategories,
  updateAdminCategory,
} from "@/lib/api";
import type { Category, CategoryPayload } from "@/types/api";

export function AdminCategoriesView() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setErrorMessage(null);
      try {
        const data = await fetchCategories();
        if (active) {
          setCategories(data);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof ApiError ? error.message : "Gagal memuat daftar kategori.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [reloadToken]);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setEditingCategory(category);
    setFormOpen(true);
  };

  const handleSaveCategory = async (payload: CategoryPayload, categoryId?: number) => {
    if (categoryId !== undefined) {
      const updated = await updateAdminCategory(categoryId, payload);
      setCategories((prev) =>
        prev
          .map((item) => (item.id === updated.id ? updated : item))
          .sort((a, b) => a.name.localeCompare(b.name)),
      );
      showToast({
        tone: "success",
        title: "Perubahan kategori disimpan",
        message: `Kategori "${updated.name}" berhasil diperbarui.`,
      });
      return;
    }

    const created = await createAdminCategory(payload);
    setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
    showToast({
      tone: "success",
      title: "Kategori baru tersimpan",
      message: `Kategori "${created.name}" berhasil ditambahkan.`,
    });
  };

  const handleDeleteCategory = async (categoryId: number) => {
    const target = categories.find((item) => item.id === categoryId);
    await deleteAdminCategory(categoryId);
    setCategories((prev) => prev.filter((item) => item.id !== categoryId));
    showToast({
      tone: "success",
      title: "Kategori dihapus",
      message: target ? `Kategori "${target.name}" telah dihapus.` : "Kategori telah dihapus.",
    });
  };

  if (loading) {
    return (
      <div className="space-y-3" aria-label="Memuat kategori admin">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (errorMessage) {
    return (
      <EmptyState
        title="Gagal memuat kategori"
        description={errorMessage}
        action={<Button onClick={() => setReloadToken((prev) => prev + 1)}>Coba lagi</Button>}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-fg-muted">{categories.length} kategori terdaftar</p>
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Kategori</span>
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={<Tag className="h-8 w-8" aria-hidden="true" />}
          title="Belum ada kategori"
          description="Buat kategori pertama untuk mengelompokkan produk di katalog."
          action={<Button onClick={handleOpenCreate}>Tambah Kategori</Button>}
        />
      ) : (
        <div className="overflow-x-auto rounded-[8px] border border-border bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/60 text-xs font-semibold text-fg-muted">
                <th className="px-4 py-3">Nama Kategori</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((category) => (
                <tr key={category.id} className="hover:bg-surface-muted/30">
                  <td className="px-4 py-3 font-semibold text-fg">{category.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-fg-muted">{category.slug}</td>
                  <td className="px-4 py-3">
                    <Badge tone="neutral">{category.products_count ?? 0} produk</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleOpenEdit(category)}
                        aria-label={`Edit ${category.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeletingCategory(category)}
                        aria-label={`Hapus ${category.name}`}
                        className="text-danger hover:bg-danger-soft"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formOpen ? (
        <CategoryFormModal
          key={editingCategory ? `edit-${editingCategory.id}` : "create"}
          open={formOpen}
          onClose={() => setFormOpen(false)}
          initialCategory={editingCategory}
          onSubmit={handleSaveCategory}
        />
      ) : null}

      <DeleteCategoryModal
        key={deletingCategory?.id ?? "none"}
        category={deletingCategory}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDeleteCategory}
      />
    </div>
  );
}
