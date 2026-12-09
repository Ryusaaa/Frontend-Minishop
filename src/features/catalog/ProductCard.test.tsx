import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProductCard } from "@/features/catalog/ProductCard";
import { mockProducts } from "@/test/fixtures";
import type { Product } from "@/types/api";

describe("ProductCard", () => {
  it("renders product info and triggers onAddToCart when in stock", async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();
    const product = mockProducts[0] as Product;

    render(<ProductCard product={product} onAddToCart={onAddToCart} />);

    expect(screen.getByText("Headphone Nirkabel Studio")).toBeInTheDocument();
    expect(screen.getByText("Stok 10")).toBeInTheDocument();

    const addButton = screen.getByRole("button", { name: /Tambah Headphone Nirkabel Studio/i });
    expect(addButton).toBeEnabled();
    await user.click(addButton);
    expect(onAddToCart).toHaveBeenCalledWith(product);
  });

  it("decrements displayed stock in real time as cartQuantity increases and disables at limit", () => {
    const lowStockProduct = mockProducts[1] as Product;

    const { rerender } = render(<ProductCard product={lowStockProduct} cartQuantity={1} />);
    expect(screen.getByText("Sisa 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Tambah Earphone Nirkabel Flex/i })).toBeEnabled();

    rerender(<ProductCard product={lowStockProduct} cartQuantity={2} />);
    expect(screen.getByText("Habis")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: /Batas stok Earphone Nirkabel Flex/i });
    expect(button).toBeDisabled();
  });

  it("renders Habis badge and disables button when stock is zero", () => {
    const outOfStockProduct = mockProducts[2] as Product;

    render(<ProductCard product={outOfStockProduct} />);

    expect(screen.getByText("Habis")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: /Stok habis Pengisi Daya Nirkabel/i });
    expect(button).toBeDisabled();
  });
});
