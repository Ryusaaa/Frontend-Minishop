"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ApiError } from "@/lib/api";
import type { Category, Product, ProductPayload } from "@/types/api";

export interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  initialProduct?: Product | null;
  onSubmit: (payload: ProductPayload, productId?: number) => Promise<void>;
}

interface ProductFieldErrors {
  category_id?: string;
  name?: string;
  description?: string;
  price?: string;
  image_url?: string;
  stock?: string;
  general?: string;
}

function getInitialValues(product: Product | null | undefined, categories: Category[]) {
  if (product) {
    return {
      categoryId: String(product.category_id),
      name: product.name,
      description: product.description,
      price: String(product.price),
      imageUrl: product.image_url,
      stock: String(product.stock),
    };
  }
  return {
    categoryId: categories[0] ? String(categories[0].id) : "",
    name: "",
    description: "",
    price: "",
    imageUrl: "",
    stock: "",
  };
}

export function ProductFormModal({
  open,
  onClose,
  categories,
  initialProduct,
  onSubmit,
}: ProductFormModalProps) {
  const initial = getInitialValues(initialProduct, categories);
  const [categoryId, setCategoryId] = useState<string>(initial.categoryId);
  const [name, setName] = useState<string>(initial.name);
  const [description, setDescription] = useState<string>(initial.description);
  const [price, setPrice] = useState<string>(initial.price);
  const [imageUrl, setImageUrl] = useState<string>(initial.imageUrl);
  const [stock, setStock] = useState<string>(initial.stock);
  const [errors, setErrors] = useState<ProductFieldErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  const isEditing = Boolean(initialProduct);

  const validateClient = (): ProductFieldErrors | null => {
    const next: ProductFieldErrors = {};
    if (categoryId === "") {
      next.category_id = "Pilih kategori produk.";
    }
    if (name.trim().length < 2) {
      next.name = "Nama produk minimal 2 karakter.";
    }
    if (description.trim() === "") {
      next.description = "Deskripsi wajib diisi.";
    }
    const parsedPrice = Number(price);
    if (price.trim() === "" || !Number.isInteger(parsedPrice) || parsedPrice < 0) {
      next.price = "Harga harus berupa bilangan bulat minimal 0.";
    }
    const parsedStock = Number(stock);
    if (stock.trim() === "" || !Number.isInteger(parsedStock) || parsedStock < 0) {
      next.stock = "Stok harus berupa bilangan bulat minimal 0.";
    }
    try {
      new URL(imageUrl.trim());
    } catch {
      next.image_url = "Masukkan URL gambar yang valid.";
    }

    return Object.keys(next).length > 0 ? next : null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clientErrors = validateClient();
    if (clientErrors) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      await onSubmit(
        {
          category_id: Number(categoryId),
          name: name.trim(),
          description: description.trim(),
          price: Number(price),
          image_url: imageUrl.trim(),
          stock: Number(stock),
        },
        initialProduct?.id,
      );
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({
          category_id: error.getFieldError("category_id"),
          name: error.getFieldError("name"),
          description: error.getFieldError("description"),
          price: error.getFieldError("price"),
          image_url: error.getFieldError("image_url"),
          stock: error.getFieldError("stock"),
          general: error.message,
        });
      } else {
        setErrors({ general: "Gagal menyimpan produk." });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Produk" : "Tambah Produk"}
      maxWidthClassName="max-w-xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errors.general ? (
          <p
            role="alert"
            className="rounded-[6px] border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
          >
            {errors.general}
          </p>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="product_category" className="text-sm font-semibold text-fg">
            Kategori
          </label>
          <select
            id="product_category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            aria-invalid={errors.category_id ? true : undefined}
            className={`h-10 w-full rounded-[6px] border bg-surface px-3 text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
              errors.category_id ? "border-danger" : "border-border"
            }`}
          >
            <option value="">Pilih kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.category_id ? (
            <p className="text-xs text-danger" role="alert">
              {errors.category_id}
            </p>
          ) : null}
        </div>

        <Input
          id="product_name"
          name="name"
          label="Nama Produk"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={errors.name}
          placeholder="Contoh: Lampu Meja Minimalis"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="product_price"
            name="price"
            type="number"
            min={0}
            label="Harga (Rupiah)"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            error={errors.price}
            placeholder="345000"
          />
          <Input
            id="product_stock"
            name="stock"
            type="number"
            min={0}
            label="Stok"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            error={errors.stock}
            placeholder="10"
          />
        </div>

        <Input
          id="product_image_url"
          name="image_url"
          type="url"
          label="URL Gambar"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          error={errors.image_url}
          placeholder="https://..."
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="product_description" className="text-sm font-semibold text-fg">
            Deskripsi
          </label>
          <textarea
            id="product_description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={errors.description ? true : undefined}
            className={`w-full rounded-[6px] border bg-surface px-3 py-2 text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
              errors.description ? "border-danger" : "border-border"
            }`}
          />
          {errors.description ? (
            <p className="text-xs text-danger" role="alert">
              {errors.description}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan Produk"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
