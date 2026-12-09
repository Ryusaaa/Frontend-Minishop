"use client";

import { PackageSearch, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { CatalogSkeleton } from "@/features/catalog/CatalogSkeleton";
import { ProductCard } from "@/features/catalog/ProductCard";
import { useOptionalCart } from "@/hooks/useCart";
import { useDebounce } from "@/hooks/useDebounce";
import { useToast } from "@/hooks/useToast";
import { ApiError, fetchCategories, fetchProducts } from "@/lib/api";
import type { Category, Product } from "@/types/api";

export interface CatalogViewProps {
  getCartQuantity?: (productId: number) => number;
  onAddToCart?: (product: Product) => void;
}

export function CatalogView({ getCartQuantity, onAddToCart }: CatalogViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const cart = useOptionalCart();
  const { showToast } = useToast();
  const resolvedGetCartQuantity = getCartQuantity ?? cart?.getItemQuantity;

  const urlSearch = searchParams.get("search") ?? "";
  const urlCategory = searchParams.get("category") ?? "";

  const [searchInput, setSearchInput] = useState<string>(urlSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>(urlCategory);
  const debouncedSearch = useDebounce(searchInput, 300);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  useEffect(() => {
    const nextParams = new URLSearchParams();
    const trimmedSearch = debouncedSearch.trim();
    if (trimmedSearch !== "") {
      nextParams.set("search", trimmedSearch);
    }
    if (selectedCategory !== "") {
      nextParams.set("category", selectedCategory);
    }

    const currentQuery = searchParams.toString();
    const nextQuery = nextParams.toString();
    if (currentQuery !== nextQuery) {
      const target = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      router.replace(target, { scroll: false });
    }
  }, [debouncedSearch, selectedCategory, pathname, router, searchParams]);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await fetchCategories();
        if (active) {
          setCategories(data);
        }
      } catch {
        if (active) {
          setCategories([]);
        }
      }
    }

    void loadCategories();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setErrorMessage(null);
      try {
        const data = await fetchProducts({
          search: debouncedSearch,
          category: selectedCategory,
        });
        if (active) {
          setProducts(data);
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof ApiError
              ? error.message
              : "Gagal memuat daftar produk. Silakan coba lagi.";
          setErrorMessage(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedCategory, reloadToken]);

  const handleResetFilters = () => {
    setSearchInput("");
    setSelectedCategory("");
    showToast({
      tone: "info",
      title: "Filter direset",
      message: "Menampilkan seluruh produk katalog.",
    });
  };

  const hasActiveFilter = searchInput.trim() !== "" || selectedCategory !== "";

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-fg">Katalog Produk</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Pilihan perangkat kerja dan kebutuhan harian dengan stok terpantau langsung.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari nama produk..."
            aria-label="Cari nama produk"
            className="h-10 w-full rounded-[6px] border border-border bg-surface pl-9 pr-9 text-sm text-fg placeholder:text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          />
          {searchInput !== "" ? (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-fg-muted hover:text-fg"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div
        className="mt-4 flex flex-wrap items-center gap-2"
        role="region"
        aria-label="Filter kategori"
      >
        <Chip active={selectedCategory === ""} onClick={() => setSelectedCategory("")}>
          Semua
        </Chip>
        {categories.map((category) => (
          <Chip
            key={category.id}
            active={selectedCategory === category.slug}
            onClick={() => setSelectedCategory(category.slug)}
          >
            {category.name}
          </Chip>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <CatalogSkeleton />
        ) : errorMessage ? (
          <EmptyState
            title="Gagal memuat katalog"
            description={errorMessage}
            action={<Button onClick={() => setReloadToken((prev) => prev + 1)}>Coba lagi</Button>}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="h-8 w-8" aria-hidden="true" />}
            title="Produk tidak ditemukan"
            description={
              hasActiveFilter
                ? "Tidak ada produk yang cocok dengan kata kunci atau kategori yang dipilih."
                : "Belum ada produk tersedia di katalog saat ini."
            }
            action={
              hasActiveFilter ? (
                <Button variant="secondary" onClick={handleResetFilters}>
                  Reset filter
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
              <div
                key={product.id}
                className="animate-fade-up flex flex-col"
                style={{ animationDelay: `${Math.min(index * 45, 320)}ms` }}
              >
                <ProductCard
                  product={product}
                  cartQuantity={resolvedGetCartQuantity ? resolvedGetCartQuantity(product.id) : 0}
                  onAddToCart={onAddToCart}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
