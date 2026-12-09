"use client";

import { ImageIcon, ImageOff, Link2, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/hooks/useToast";
import { ApiError, uploadAdminProductImage } from "@/lib/api";
import { extractDigits, formatDigitsWithDots } from "@/lib/format";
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
  const { showToast } = useToast();
  const initial = getInitialValues(initialProduct, categories);
  const [categoryId, setCategoryId] = useState<string>(initial.categoryId);
  const [name, setName] = useState<string>(initial.name);
  const [description, setDescription] = useState<string>(initial.description);
  const [priceFormatted, setPriceFormatted] = useState<string>(initial.price);
  const [imageMode, setImageMode] = useState<ImageInputMode>("url");
  const [imageUrl, setImageUrl] = useState<string>(initial.imageUrl);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);
  const [stock, setStock] = useState<string>(initial.stock);
  const [errors, setErrors] = useState<ProductFieldErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const clearFieldError = (field: keyof ProductFieldErrors) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined, general: undefined } : prev));
  };

  const handlePriceChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPriceFormatted(formatDigitsWithDots(event.target.value));
    clearFieldError("price");
  };

  const processImageFile = async (file: File) => {
    setUploadingImage(true);
    setFailedPreviewUrl(null);
    clearFieldError("image_url");

    try {
      const result = await uploadAdminProductImage(file);
      setImageUrl(result.url);
      setUploadedFileName(file.name);
      showToast({
        tone: "success",
        title: "Foto produk diunggah",
        message: `File "${file.name}" siap disimpan.`,
      });
    } catch (error) {
      const message =
        error instanceof ApiError
          ? (error.getFieldError("image") ?? error.message)
          : "Gagal mengunggah gambar.";
      setErrors((prev) => ({ ...prev, image_url: message }));
      setUploadedFileName(null);
      showToast({
        tone: "error",
        title: "Gagal mengunggah foto",
        message,
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    await processImageFile(file);
  };

  const handleDrop = async (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (uploadingImage) {
      return;
    }
    const file = event.dataTransfer.files?.[0];
    if (!file) {
      return;
    }
    await processImageFile(file);
  };

  const handleClearImage = () => {
    setImageUrl("");
    setUploadedFileName(null);
    setFailedPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    clearFieldError("image_url");
    showToast({
      tone: "info",
      title: "Foto dihapus",
      message: "Pilih URL baru atau unggah gambar lain.",
    });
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

  const trimmedImageUrl = imageUrl.trim();
  const showPreview = isValidUrl(trimmedImageUrl);
  const previewHasError = failedPreviewUrl !== null && failedPreviewUrl === trimmedImageUrl;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Produk" : "Tambah Produk"}
      subtitle={
        isEditing
          ? "Perbarui detail, harga, stok, atau foto produk."
          : "Lengkapi detail produk untuk ditampilkan di katalog toko."
      }
      maxWidthClassName="max-w-2xl"
      paddedBody={false}
    >
      {successMessage ? (
        <div
          role="status"
          className="animate-pop-in flex flex-col items-center justify-center px-6 py-12 text-center"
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
        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {errors.general ? (
              <p
                role="alert"
                className="rounded-[6px] border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
              >
                {errors.general}
              </p>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <Input
                  id="product_name"
                  name="name"
                  label="Nama Produk"
                  required
                  autoFocus
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearFieldError("name");
                  }}
                  error={errors.name}
                  placeholder="Contoh: Lampu Meja Minimalis"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-5">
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
                  onChange={(event) => {
                    setCategoryId(event.target.value);
                    clearFieldError("category_id");
                  }}
                  aria-invalid={errors.category_id ? true : undefined}
                  className={`h-10 w-full rounded-[6px] border bg-surface px-3 text-sm text-fg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent motion-reduce:transition-none ${
                    errors.category_id
                      ? "border-danger"
                      : "border-border hover:border-border-strong"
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
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="product_price" className="text-sm font-semibold text-fg">
                  Harga (Rupiah)
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <div
                  className={`flex h-10 items-center overflow-hidden rounded-[6px] border bg-surface transition-colors duration-150 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent motion-reduce:transition-none ${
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

              <div className="flex flex-col gap-1.5">
                <label htmlFor="product_stock" className="text-sm font-semibold text-fg">
                  Stok
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <div
                  className={`flex h-10 items-center overflow-hidden rounded-[6px] border bg-surface transition-colors duration-150 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent motion-reduce:transition-none ${
                    errors.stock ? "border-danger" : "border-border hover:border-border-strong"
                  }`}
                >
                  <input
                    id="product_stock"
                    name="stock"
                    type="number"
                    min={0}
                    required
                    value={stock}
                    onChange={(event) => {
                      setStock(event.target.value);
                      clearFieldError("stock");
                    }}
                    aria-invalid={errors.stock ? true : undefined}
                    placeholder="10"
                    className="h-full w-full bg-transparent px-3 font-mono text-sm text-fg placeholder:text-fg-muted focus:outline-none"
                  />
                  <span className="flex h-full items-center border-l border-border bg-surface-muted px-3 text-xs font-medium text-fg-muted">
                    unit
                  </span>
                </div>
                {errors.stock ? (
                  <p className="text-xs text-danger" role="alert">
                    {errors.stock}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="product_description" className="text-sm font-semibold text-fg">
                  Deskripsi
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <span className="text-xs text-fg-muted">{description.length} karakter</span>
              </div>
              <textarea
                id="product_description"
                rows={3}
                required
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearFieldError("description");
                }}
                placeholder="Jelaskan keunggulan, bahan, atau ukuran produk secara singkat..."
                aria-invalid={errors.description ? true : undefined}
                className={`w-full rounded-[6px] border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-muted transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent motion-reduce:transition-none ${
                  errors.description ? "border-danger" : "border-border hover:border-border-strong"
                }`}
              />
              {errors.description ? (
                <p className="text-xs text-danger" role="alert">
                  {errors.description}
                </p>
              ) : null}
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-fg">
                  Gambar Produk
                  <span className="ml-0.5 text-danger" aria-hidden="true">
                    *
                  </span>
                </span>
                <div
                  role="group"
                  aria-label="Metode input gambar"
                  className="inline-flex rounded-[6px] border border-border bg-surface-muted/60 p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={imageMode === "url"}
                    onClick={() => {
                      setImageMode("url");
                      clearFieldError("image_url");
                    }}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-[4px] px-2.5 text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                      imageMode === "url"
                        ? "bg-surface text-fg shadow-xs"
                        : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>URL Gambar</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={imageMode === "upload"}
                    onClick={() => {
                      setImageMode("upload");
                      clearFieldError("image_url");
                    }}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-[4px] px-2.5 text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                      imageMode === "upload"
                        ? "bg-surface text-fg shadow-xs"
                        : "text-fg-muted hover:text-fg"
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload File</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-[8px] border border-border bg-bg p-3 sm:flex-row sm:items-start">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-border bg-surface-muted">
                  {uploadingImage ? (
                    <div className="flex flex-col items-center gap-1 text-fg-muted">
                      <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />
                      <span className="text-[11px]">Mengunggah</span>
                    </div>
                  ) : showPreview && !previewHasError ? (
                    <>
                      <Image
                        src={trimmedImageUrl}
                        alt="Pratinjau gambar produk"
                        fill
                        sizes="96px"
                        className="object-cover"
                        onError={() => setFailedPreviewUrl(trimmedImageUrl)}
                      />
                      <button
                        type="button"
                        onClick={handleClearImage}
                        aria-label="Hapus gambar"
                        className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-fg/75 text-white transition-opacity duration-150 hover:bg-fg focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  ) : previewHasError ? (
                    <div className="flex flex-col items-center gap-1 px-2 text-center text-danger">
                      <ImageOff className="h-5 w-5 opacity-80" aria-hidden="true" />
                      <span className="text-[11px] leading-tight">Gambar gagal dimuat</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1 px-2 text-center text-fg-muted">
                      <ImageIcon className="h-5 w-5 opacity-60" aria-hidden="true" />
                      <span className="text-[11px] leading-tight">Pratinjau foto</span>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  {imageMode === "url" ? (
                    <>
                      <Input
                        id="product_image_url"
                        name="image_url"
                        type="url"
                        aria-label="URL Gambar"
                        required
                        value={imageUrl}
                        onChange={(event) => {
                          setImageUrl(event.target.value);
                          setFailedPreviewUrl(null);
                          clearFieldError("image_url");
                        }}
                        error={errors.image_url}
                        placeholder="https://images.unsplash.com/..."
                      />
                      <p className="text-xs text-fg-muted">
                        Masukkan tautan gambar langsung (JPG, PNG, atau WEBP).
                      </p>
                    </>
                  ) : (
                    <>
                      <label
                        htmlFor="product_image_file"
                        onDragOver={(event) => {
                          event.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-[6px] border border-dashed px-3 py-3 text-center transition-colors duration-150 motion-reduce:transition-none ${
                          errors.image_url
                            ? "border-danger bg-surface"
                            : isDragging
                              ? "border-accent bg-accent-soft/50"
                              : "border-border-strong bg-surface hover:bg-surface-muted/60"
                        }`}
                      >
                        <Upload className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                        <span className="text-xs font-semibold text-fg">
                          {uploadingImage
                            ? "Mengunggah gambar..."
                            : uploadedFileName
                              ? `File terpilih: ${uploadedFileName}`
                              : "Klik atau seret gambar ke sini"}
                        </span>
                        <span className="text-[11px] text-fg-muted">
                          Format JPG, PNG, WEBP (maks. 2 MB)
                        </span>
                        <input
                          ref={fileInputRef}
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
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-border bg-surface-muted/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-fg-muted">
              Kolom bertanda <span className="font-semibold text-danger">*</span> wajib diisi.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button variant="secondary" onClick={onClose} disabled={submitting || uploadingImage}>
                Batal
              </Button>
              <Button type="submit" disabled={submitting || uploadingImage}>
                {submitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan Produk"}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
