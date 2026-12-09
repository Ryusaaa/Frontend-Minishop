import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CartProvider } from "@/features/cart/CartContext";
import { CatalogView } from "@/features/catalog/CatalogView";
import { mockCategories, mockProducts } from "@/test/fixtures";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/categories`, () => HttpResponse.json({ data: mockCategories })),
  http.get(`${BASE}/products`, () => HttpResponse.json({ data: mockProducts })),
);

beforeAll(() => server.listen());
beforeEach(() => {
  window.localStorage.clear();
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("Cart persistence flow", () => {
  it("adds items up to stock limit and persists across reload", async () => {
    const user = userEvent.setup();

    const { unmount } = render(
      <CartProvider>
        <SiteHeader />
        <CatalogView />
      </CartProvider>,
    );

    const addLowStock = await screen.findByRole("button", {
      name: "Tambah Earphone Nirkabel Flex",
    });

    await user.click(addLowStock);
    await user.click(addLowStock);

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
