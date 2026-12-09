"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useOptionalCart } from "@/hooks/useCart";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/types/api";

export interface ProductCardProps {
  product: Product;
  cartQuantity?: number;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, cartQuantity = 0, onAddToCart }: ProductCardProps) {
  const cart = useOptionalCart();
  const [justAdded, setJustAdded] = useState<boolean>(false);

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

  const isOutOfStock = product.stock <= 0;
  const isMaxInCart = !isOutOfStock && cartQuantity >= product.stock;
  const isDisabled = isOutOfStock || isMaxInCart;

  let buttonLabel = "Tambah";
  if (isOutOfStock) {
    buttonLabel = "Stok habis";
  } else if (isMaxInCart) {
    buttonLabel = "Batas stok";
  }

  const handleAddClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      cart?.addToCart(product, 1, event.currentTarget);
    }
    setJustAdded(true);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-[8px] border border-border bg-surface">
      <Link
        href={`/products/${product.id}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs text-fg-muted">
              {product.category?.name ?? "Umum"}
            </span>
            {isOutOfStock ? (
              <Badge tone="danger">Habis</Badge>
            ) : product.stock <= 3 ? (
              <Badge tone="warning">Sisa {product.stock}</Badge>
            ) : (
              <span className="text-xs text-fg-muted">Stok {product.stock}</span>
            )}
          </div>

          <h2 className="mt-1.5 line-clamp-2 text-sm font-semibold text-fg">
            <Link
              href={`/products/${product.id}`}
              className="hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {product.name}
            </Link>
          </h2>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <span className="font-mono text-sm font-semibold text-fg">
            {formatRupiah(product.price)}
          </span>
          <Button
            size="sm"
            variant={isDisabled ? "secondary" : "primary"}
            disabled={isDisabled}
            onClick={handleAddClick}
            aria-label={`${buttonLabel} ${product.name}`}
            className="active:scale-95 motion-reduce:transform-none"
          >
            {justAdded && !isDisabled ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Masuk</span>
              </>
            ) : (
              buttonLabel
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
