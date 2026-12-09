import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CartProvider } from "@/features/cart/CartContext";
import { CatalogView } from "@/features/catalog/CatalogView";
import { mockCategories, mockProducts } from "@/test/fixtures";

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/categories`, () => HttpResponse.json({ data: mockCategories })),
  http.get(`${BASE}/products`, () => HttpResponse.json({ data: mockProducts })),
);

beforeAll(() => server.listen());
beforeEach(() => {
  window.localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  server.resetHandlers();
});
afterAll(() => server.close());

describe("Cart persistence and motion flow", () => {
  it("adds items with bump/fly motion up to stock limit and persists across reload", async () => {
    const user = userEvent.setup();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 100,
      y: 100,
      width: 40,
      height: 40,
      top: 100,
      left: 100,
      right: 140,
      bottom: 140,
      toJSON: () => ({}),
    });

    const { unmount } = render(
      <CartProvider>
        <SiteHeader />
        <CatalogView />
      </CartProvider>,
    );

    const addLowStock = await screen.findByRole("button", {
      name: "Tambah Earphone Nirkabel Flex",
    });
    expect(screen.getByText("Sisa 2")).toBeInTheDocument();

    await user.click(addLowStock);

    expect(screen.getByText("Sisa 1")).toBeInTheDocument();
    const cartButton = screen.getByRole("button", { name: "Buka keranjang (1 item)" });
    expect(cartButton.querySelector(".animate-cart-bump")).toBeInTheDocument();

    await user.click(addLowStock);

    expect(screen.getAllByText("Habis")).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: "Batas stok Earphone Nirkabel Flex" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Buka keranjang (2 item)" })).toBeInTheDocument();

    unmount();

    render(
      <CartProvider>
        <SiteHeader />
        <CatalogView />
      </CartProvider>,
    );

    expect(screen.getByRole("button", { name: "Buka keranjang (2 item)" })).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: "Batas stok Earphone Nirkabel Flex" }),
    ).toBeDisabled();
  });
});
