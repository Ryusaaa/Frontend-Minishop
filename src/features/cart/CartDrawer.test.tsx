import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CART_STORAGE_KEY, CartProvider } from "@/features/cart/CartContext";
import { useCart } from "@/hooks/useCart";
import { mockProducts } from "@/test/fixtures";
import type { Product } from "@/types/api";

function CartTrigger() {
  const { addToCart } = useCart();
  const product = mockProducts[1] as Product;

  return (
    <button type="button" onClick={() => addToCart(product, 1)}>
      Tambah Item Uji
    </button>
  );
}

describe("CartDrawer", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("opens drawer, updates quantity up to stock limit, and removes item", async () => {
    const user = userEvent.setup();

    render(
      <CartProvider>
        <SiteHeader />
        <CartTrigger />
      </CartProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Buka keranjang (0 item)" }));
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tutup panel" }));
    await user.click(screen.getByRole("button", { name: "Tambah Item Uji" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Earphone Nirkabel Flex ditambahkan ke keranjang",
    );

    await user.click(screen.getByRole("button", { name: "Buka keranjang (1 item)" }));
    expect(screen.getByRole("dialog", { name: "Keranjang Belanja" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tambah jumlah earphone nirkabel flex" }));
    expect(screen.getByText("Mencapai batas stok tersedia (2).")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tambah jumlah earphone nirkabel flex" }),
    ).toBeDisabled();
    expect(screen.getByRole("link", { name: "Checkout" })).toHaveAttribute("href", "/checkout");

    await user.click(screen.getByRole("button", { name: "Hapus Earphone Nirkabel Flex" }));
    expect(screen.getByText("Keranjang masih kosong")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Earphone Nirkabel Flex dihapus dari keranjang",
    );
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBe("[]");
  });
});
