"use client";

import { ImageIcon, Link2, Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ApiError, uploadAdminProductImage } from "@/lib/api";
import { extractDigits, formatDigitsWithDots, formatRupiah } from "@/lib/format";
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

type ImageInputMode = "url" | "upload";

function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function getInitialValues(product: Product | null | undefined, categories: Category[]) {
  if (product) {
    return {
      categoryId: String(product.category_id),
      name: product.name,
      description: product.description,
      price: formatDigitsWithDots(String(product.price)),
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
  const [priceFormatted, setPriceFormatted] = useState<string>(initial.price);
  const [imageMode, setImageMode] = useState<ImageInputMode>("url");
  const [imageUrl, setImageUrl] = useState<string>(initial.imageUrl);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const [stock, setStock] = useState<string>(initial.stock);
  const [errors, setErrors] = useState<ProductFieldErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isEditing = Boolean(initialProduct);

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

  const handlePriceChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPriceFormatted(formatDigitsWithDots(event.target.value));
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploadingImage(true);
    setErrors((prev) => ({ ...prev, image_url: undefined }));

    try {
      const result = await uploadAdminProductImage(file);
      setImageUrl(result.url);
      setUploadedFileName(file.name);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? (error.getFieldError("image") ?? error.message)
          : "Gagal mengunggah gambar.";
      setErrors((prev) => ({ ...prev, image_url: message }));
      setUploadedFileName(null);
    } finally {
      setUploadingImage(false);
    }
  };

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
    const priceDigits = extractDigits(priceFormatted);
    const parsedPrice = Number(priceDigits);
    if (priceDigits === "" || !Number.isInteger(parsedPrice) || parsedPrice < 0) {
      next.price = "Harga harus berupa bilangan bulat minimal 0.";
    }
    const parsedStock = Number(stock);
    if (stock.trim() === "" || !Number.isInteger(parsedStock) || parsedStock < 0) {
      next.stock = "Stok harus berupa bilangan bulat minimal 0.";
    }
    if (!isValidUrl(imageUrl.trim())) {
      next.image_url =
        imageMode === "upload"
          ? "Unggah file gambar produk terlebih dahulu."
          : "Masukkan URL gambar yang valid.";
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
      const parsedPrice = Number(extractDigits(priceFormatted));
      await onSubmit(
        {
          category_id: Number(categoryId),
          name: name.trim(),
          description: description.trim(),
          price: parsedPrice,
          image_url: imageUrl.trim(),
          stock: Number(stock),
        },
        initialProduct?.id,
      );
      setSuccessMessage(
        isEditing ? "Perubahan produk berhasil disimpan" : "Produk berhasil ditambahkan",
      );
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

  const showPreview = isValidUrl(imageUrl.trim());
  const selectedCategoryName =
    categories.find((item) => String(item.id) === categoryId)?.name ?? "Kategori";
  const previewPriceValue = Number(extractDigits(priceFormatted) || "0");
  const previewStockValue = stock.trim() === "" ? null : Number(stock);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Produk" : "Tambah Produk"}
      maxWidthClassName="max-w-3xl"
    >
      {successMessage ? (
        <div
          role="status"
          className="animate-pop-in flex flex-col items-center justify-center py-10 text-center"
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
          <p className="mt-1 text-xs text-fg-muted">Daftar produk telah diperbarui.</p>
          <Button variant="secondary" size="sm" className="mt-5" onClick={onClose}>
            Tutup
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-border bg-surface-muted/50 px-3 py-2 text-xs text-fg-muted">
            <span>
              Lengkapi informasi produk di bawah ini. Kolom bertanda{" "}
              <span className="font-semibold text-danger">*</span> wajib diisi.
            </span>
          </div>

          {errors.general ? (
            <p
              role="alert"
              className="rounded-[6px] border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
            >
              {errors.general}
            </p>
          ) : null}

          <div className="grid gap-6 md:grid-cols-12 md:items-start">
            <div className="space-y-3 rounded-[8px] border border-border bg-bg p-3.5 md:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                  Pratinjau Kartu
                </span>
                {previewStockValue !== null && !Number.isNaN(previewStockValue) ? (
                  previewStockValue <= 0 ? (
                    <Badge tone="danger">Habis</Badge>
                  ) : previewStockValue <= 3 ? (
                    <Badge tone="warning">Sisa {previewStockValue}</Badge>
                  ) : (
                    <Badge tone="accent">Stok {previewStockValue}</Badge>
                  )
                ) : null}
              </div>

              <div className="overflow-hidden rounded-[8px] border border-border bg-surface">
                <div className="relative flex aspect-[4/5] w-full items-center justify-center bg-surface-muted">
                  {showPreview ? (
                    <Image
                      src={imageUrl.trim()}
                      alt="Pratinjau gambar produk"
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 px-4 text-center text-fg-muted">
                      <ImageIcon className="h-7 w-7 opacity-60" aria-hidden="true" />
                      <span className="text-xs">Pratinjau gambar tampil di sini</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1 p-3">
                  <p className="truncate text-[11px] text-fg-muted">{selectedCategoryName}</p>
                  <p className="truncate text-sm font-semibold text-fg">
                    {name.trim() !== "" ? name.trim() : "Nama Produk"}
                  </p>
                  <p className="font-mono text-sm font-semibold text-fg">
                    {formatRupiah(previewPriceValue)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-fg">
                    Gambar Produk
                    <span className="ml-0.5 text-danger" aria-hidden="true">
                      *
                    </span>
                  </span>
                  <div
                    role="group"
                    aria-label="Metode input gambar"
                    className="inline-flex rounded-[6px] border border-border bg-surface p-0.5"
                  >
                    <button
                      type="button"
                      aria-pressed={imageMode === "url"}
                      onClick={() => setImageMode("url")}
                      className={`inline-flex h-7 items-center gap-1 rounded-[4px] px-2.5 text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                        imageMode === "url" ? "bg-accent text-white" : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      <Link2 className="h-3 w-3" aria-hidden="true" />
                      <span>URL Gambar</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={imageMode === "upload"}
                      onClick={() => setImageMode("upload")}
                      className={`inline-flex h-7 items-center gap-1 rounded-[4px] px-2.5 text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                        imageMode === "upload"
                          ? "bg-accent text-white"
                          : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      <span>Upload File</span>
                    </button>
                  </div>
                </div>

                {imageMode === "url" ? (
                  <Input
                    id="product_image_url"
                    name="image_url"
                    type="url"
                    aria-label="URL Gambar"
                    required
                    value={imageUrl}
                    onChange={(event) => setImageUrl(event.target.value)}
                    error={errors.image_url}
                    placeholder="https://..."
                  />
                ) : (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="product_image_file"
                      className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[6px] border border-dashed bg-surface px-3 py-4 text-center transition-colors duration-150 hover:bg-surface-muted/60 motion-reduce:transition-none ${
                        errors.image_url ? "border-danger" : "border-border-strong"
                      }`}
                    >
                      <Upload className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                      <span className="text-xs font-semibold text-fg">
                        {uploadingImage
                          ? "Mengunggah gambar..."
                          : uploadedFileName
                            ? `File terpilih: ${uploadedFileName}`
                            : "Pilih file gambar (JPG, PNG, WEBP, maks. 2 MB)"}
                      </span>
                      <input
                        id="product_image_file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        disabled={uploadingImage}
                        className="sr-only"
                      />
                    </label>
                    {errors.image_url ? (
                      <p className="text-xs text-danger" role="alert">
                        {errors.image_url}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 md:col-span-7">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="product_category" className="text-sm font-semibold text-fg">
                  Kategori
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <select
                  id="product_category"
                  required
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
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                error={errors.name}
                placeholder="Contoh: Lampu Meja Minimalis"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="product_price" className="text-sm font-semibold text-fg">
                    Harga (Rupiah)
                    <span className="ml-0.5 text-danger" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div
                    className={`flex h-10 items-center overflow-hidden rounded-[6px] border bg-surface focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent ${
                      errors.price ? "border-danger" : "border-border hover:border-border-strong"
                    }`}
                  >
                    <span className="flex h-full items-center border-r border-border bg-surface-muted px-3 font-mono text-xs font-semibold text-fg-muted">
                      Rp
                    </span>
                    <input
                      id="product_price"
                      name="price"
                      type="text"
                      inputMode="numeric"
                      required
                      value={priceFormatted}
                      onChange={handlePriceChange}
                      aria-invalid={errors.price ? true : undefined}
                      placeholder="345.000"
                      className="h-full w-full bg-transparent px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:outline-none"
                    />
                  </div>
                  {errors.price ? (
                    <p className="text-xs text-danger" role="alert">
                      {errors.price}
                    </p>
                  ) : null}
                </div>

                <Input
                  id="product_stock"
                  name="stock"
                  type="number"
                  min={0}
                  label="Stok"
                  required
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  error={errors.stock}
                  placeholder="10"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="product_description" className="text-sm font-semibold text-fg">
                  Deskripsi
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  id="product_description"
                  rows={5}
                  required
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Jelaskan spesifikasi utama atau bahan produk..."
                  aria-invalid={errors.description ? true : undefined}
                  className={`w-full rounded-[6px] border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
                    errors.description ? "border-danger" : "border-border"
                  }`}
                />
                {errors.description ? (
                  <p className="text-xs text-danger" role="alert">
                    {errors.description}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} disabled={submitting || uploadingImage}>
              Batal
            </Button>
            <Button type="submit" disabled={submitting || uploadingImage}>
              {submitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan Produk"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
