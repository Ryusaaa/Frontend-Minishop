"use client";

import { ArrowLeft, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Skeleton } from "@/components/ui/Skeleton";
import { useOptionalCart } from "@/hooks/useCart";
import { ApiError, fetchProduct } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/types/api";

export interface ProductDetailViewProps {
  productId: string;
  cartQuantity?: number;
  onAddToCart?: (product: Product, quantity: number) => void;
}

export function ProductDetailView({
  productId,
  cartQuantity,
  onAddToCart,
}: ProductDetailViewProps) {
  const cart = useOptionalCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const resolvedCartQuantity =
    cartQuantity ?? (product ? cart?.getItemQuantity(product.id) : undefined) ?? 0;

  useEffect(() => {
    if (!justAdded) {
      return;
    }
    const timer = setTimeout(() => {
      setJustAdded(false);
    }, 750);
    return () => {
      clearTimeout(timer);
    };
  }, [justAdded]);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setErrorMessage(null);
      setErrorStatus(null);
      try {
        const data = await fetchProduct(productId);
        if (active) {
          setProduct(data);
          setQuantity(1);
        }
      } catch (error) {
        if (active) {
          if (error instanceof ApiError) {
            setErrorStatus(error.status);
            setErrorMessage(error.message);
          } else {
            setErrorStatus(500);
            setErrorMessage("Gagal memuat detail produk.");
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProduct();

    return () => {
      active = false;
    };
  }, [productId, reloadToken]);

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <Skeleton className="h-5 w-36" />
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-[4/5] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-11 w-48" />
          </div>
        </div>
      </section>
    );
  }

  if (errorMessage || !product) {
    const isNotFound = errorStatus === 404;

    return (
      <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <EmptyState
          title={isNotFound ? "Produk tidak ditemukan" : "Gagal memuat produk"}
          description={errorMessage ?? "Data produk tidak tersedia."}
          action={
            <div className="flex items-center gap-3">
              {!isNotFound ? (
                <Button onClick={() => setReloadToken((prev) => prev + 1)}>Coba lagi</Button>
              ) : null}
              <Link
                href="/"
                className="inline-flex h-10 items-center rounded-[6px] border border-border bg-surface px-4 text-sm font-semibold text-fg hover:bg-surface-muted"
              >
                Kembali ke katalog
              </Link>
            </div>
          }
        />
      </section>
    );
  }

  const remainingStock = Math.max(0, product.stock - resolvedCartQuantity);
  const isOutOfStock = product.stock <= 0;
  const isMaxInCart = !isOutOfStock && remainingStock <= 0;
  const effectiveQuantity = Math.min(quantity, Math.max(1, remainingStock));

  const handleAddClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (onAddToCart) {
      onAddToCart(product, effectiveQuantity);
    } else {
      cart?.addToCart(product, effectiveQuantity, event.currentTarget);
    }
    setJustAdded(true);
  };

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors duration-150 hover:text-fg motion-reduce:transition-none"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke katalog</span>
      </Link>

      <div className="animate-fade-up mt-6 grid gap-8 md:grid-cols-2 md:items-start">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[8px] border border-border bg-surface-muted">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col gap-5 rounded-[8px] border border-border bg-surface p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                {product.category?.name ?? "Umum"}
              </span>
              {remainingStock <= 0 ? (
                <Badge key="habis" tone="danger" className="animate-pop-in">
                  Habis
                </Badge>
              ) : remainingStock <= 3 ? (
                <Badge key={remainingStock} tone="warning" className="animate-pop-in">
                  Sisa {remainingStock}
                </Badge>
              ) : (
                <Badge key={remainingStock} tone="accent" className="animate-pop-in">
                  Stok {remainingStock}
                </Badge>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-fg">{product.name}</h1>
            <p className="mt-3 font-mono text-xl font-semibold text-fg">
              {formatRupiah(product.price)}
            </p>
          </div>

          <p className="border-t border-border pt-4 text-sm leading-relaxed text-fg-muted">
            {product.description}
          </p>

          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <QuantityStepper
                value={effectiveQuantity}
                min={1}
                max={Math.max(1, remainingStock)}
                onChange={setQuantity}
                disabled={isOutOfStock || isMaxInCart}
                label="Jumlah produk"
              />
              <Button
                size="lg"
                className="flex-1 active:scale-[0.98] motion-reduce:transform-none"
                disabled={isOutOfStock || isMaxInCart}
                onClick={handleAddClick}
              >
                {isOutOfStock ? (
                  "Stok habis"
                ) : isMaxInCart ? (
                  "Batas stok tercapai"
                ) : justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Ditambahkan</span>
                  </>
                ) : (
                  "Tambah ke keranjang"
                )}
              </Button>
            </div>

            {resolvedCartQuantity > 0 && !isOutOfStock ? (
              <p className="text-xs text-fg-muted">
                {isMaxInCart
                  ? `Semua stok tersedia (${product.stock}) sudah ada di keranjang Anda.`
                  : `${resolvedCartQuantity} item sudah di keranjang. Bisa tambah maksimal ${remainingStock} lagi.`}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
