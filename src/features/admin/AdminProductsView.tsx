"use client";

import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { DeleteProductModal } from "@/features/admin/DeleteProductModal";
import { ProductFormModal } from "@/features/admin/ProductFormModal";
import { useToast } from "@/hooks/useToast";
import {
  ApiError,
  createAdminProduct,
  deleteAdminProduct,
  fetchCategories,
  fetchProducts,
  updateAdminProduct,
} from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type { Category, Product, ProductPayload } from "@/types/api";

export const ADMIN_PRODUCTS_PAGE_SIZE = 5;

export function AdminProductsView() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setErrorMessage(null);
      try {
        const [productList, categoryList] = await Promise.all([fetchProducts(), fetchCategories()]);
        if (active) {
          setProducts(productList);
          setCategories(categoryList);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(error instanceof ApiError ? error.message : "Gagal memuat data produk.");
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
    setEditingProduct(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleSaveProduct = async (payload: ProductPayload, productId?: number) => {
    if (productId !== undefined) {
      const updated = await updateAdminProduct(productId, payload);
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showToast({
        tone: "success",
        title: "Perubahan produk disimpan",
        message: `Produk "${updated.name}" berhasil diperbarui.`,
      });
      return;
    }

    const created = await createAdminProduct(payload);
    setProducts((prev) => [created, ...prev]);
    setCurrentPage(1);
    showToast({
      tone: "success",
      title: "Produk baru tersimpan",
      message: `Produk "${created.name}" berhasil ditambahkan ke katalog.`,
    });
  };

  const handleDeleteProduct = async (productId: number) => {
    const target = products.find((item) => item.id === productId);
    await deleteAdminProduct(productId);
    setProducts((prev) => prev.filter((item) => item.id !== productId));
    showToast({
      tone: "success",
      title: "Produk dihapus",
      message: target
        ? `Produk "${target.name}" telah dihapus dari katalog.`
        : "Produk telah dihapus dari katalog.",
    });
  };

  if (loading) {
    return (
      <div className="space-y-3" aria-label="Memuat produk admin">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (errorMessage) {
    return (
      <EmptyState
        title="Gagal memuat produk"
        description={errorMessage}
        action={<Button onClick={() => setReloadToken((prev) => prev + 1)}>Coba lagi</Button>}
      />
    );
  }

  const totalPages = Math.max(1, Math.ceil(products.length / ADMIN_PRODUCTS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ADMIN_PRODUCTS_PAGE_SIZE;
  const paginatedProducts = products.slice(startIndex, startIndex + ADMIN_PRODUCTS_PAGE_SIZE);
  const rangeStart = products.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + ADMIN_PRODUCTS_PAGE_SIZE, products.length);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-fg-muted">{products.length} produk terdaftar</p>
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Produk</span>
        </Button>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="Belum ada produk"
          description="Tambahkan produk pertama untuk mulai menjual di katalog."
          action={<Button onClick={handleOpenCreate}>Tambah Produk</Button>}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-[8px] border border-border bg-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs font-semibold text-fg-muted">
                  <th className="px-4 py-3">Produk</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Harga</th>
                  <th className="px-4 py-3">Stok</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-surface-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[6px] border border-border bg-surface-muted">
                          <Image
                            src={product.image_url}
                            alt={product.name}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                        <span className="font-semibold text-fg">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-fg-muted">{product.category?.name ?? "-"}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-fg">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      {product.stock <= 0 ? (
                        <Badge tone="danger">Habis</Badge>
                      ) : product.stock <= 3 ? (
                        <Badge tone="warning">Sisa {product.stock}</Badge>
                      ) : (
                        <span className="font-mono text-fg">{product.stock}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleOpenEdit(product)}
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeletingProduct(product)}
                          aria-label={`Hapus ${product.name}`}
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

          <div className="flex flex-col items-center justify-between gap-3 rounded-[8px] border border-border bg-surface px-4 py-3 sm:flex-row">
            <p className="text-xs text-fg-muted">
              Menampilkan <span className="font-mono font-semibold text-fg">{rangeStart}</span>–
              <span className="font-mono font-semibold text-fg">{rangeEnd}</span> dari{" "}
              <span className="font-mono font-semibold text-fg">{products.length}</span> produk
            </p>

            <nav aria-label="Paginasi produk" className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sebelumnya</span>
              </Button>

              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                const isActive = pageNumber === safePage;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`inline-flex h-8 min-w-8 items-center justify-center rounded-[6px] border px-2 font-mono text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                      isActive
                        ? "border-accent bg-accent text-white"
                        : "border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg"
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <Button
                size="sm"
                variant="secondary"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                aria-label="Halaman berikutnya"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </nav>
          </div>
        </>
      )}

      {formOpen ? (
        <ProductFormModal
          key={editingProduct ? `edit-${editingProduct.id}` : "create"}
          open={formOpen}
          onClose={() => setFormOpen(false)}
          categories={categories}
          initialProduct={editingProduct}
          onSubmit={handleSaveProduct}
        />
      ) : null}

      <DeleteProductModal
        product={deletingProduct}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleDeleteProduct}
      />
    </div>
  );
}
