import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CART_STORAGE_KEY, CartProvider } from "@/features/cart/CartContext";
import { CheckoutView } from "@/features/checkout/CheckoutView";
import { mockOrder, mockProducts } from "@/test/fixtures";
import { resetNavigationMock } from "@/test/navigation";

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.post(`${BASE}/orders`, () => HttpResponse.json({ data: mockOrder }, { status: 201 })),
  http.get(`${BASE}/products`, () => HttpResponse.json({ data: mockProducts })),
);

beforeAll(() => server.listen());
beforeEach(() => {
  window.localStorage.clear();
  resetNavigationMock("/checkout");
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function seedCart(quantity = 2) {
  window.localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify([
      {
        productId: 1,
        name: "Headphone Nirkabel Studio",
        price: 1450000,
        imageUrl:
          "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp",
        stock: 10,
        quantity,
      },
    ]),
  );
}

describe("CheckoutView", () => {
  it("shows empty cart state when cart has no items", () => {
    render(
      <CartProvider>
        <CheckoutView />
      </CartProvider>,
    );

    expect(screen.getByRole("heading", { name: "Keranjang masih kosong" })).toBeInTheDocument();
  });

  it("validates customer name and email before submitting", async () => {
    const user = userEvent.setup();
    seedCart(1);

    render(
      <CartProvider>
        <CheckoutView />
      </CartProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Buat Pesanan" }));

    expect(screen.getByText("Nama lengkap minimal 2 karakter.")).toBeInTheDocument();
    expect(screen.getByText("Masukkan alamat email yang valid.")).toBeInTheDocument();
  });

  it("completes checkout, renders order confirmation, and clears cart", async () => {
    const user = userEvent.setup();
    seedCart(2);

    render(
      <CartProvider>
        <SiteHeader />
        <CheckoutView />
      </CartProvider>,
    );

    await user.type(screen.getByLabelText(/Nama Lengkap/i), "Budi Santoso");
    await user.type(screen.getByLabelText(/Alamat Email/i), "budi@example.com");
    await user.click(screen.getByRole("button", { name: "Buat Pesanan" }));

    expect(await screen.findByRole("heading", { name: "Order berhasil" })).toBeInTheDocument();
    expect(screen.getByText("ORD-20261209-AB12CD")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buka keranjang (0 item)" })).toBeInTheDocument();
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBe("[]");
  });

  it("displays per-item stock error on 422 and syncs cart with latest stock", async () => {
    const user = userEvent.setup();
    seedCart(5);

    server.use(
      http.post(`${BASE}/orders`, () =>
        HttpResponse.json(
          {
            message: "Stok Headphone Nirkabel Studio tidak mencukupi (tersisa 2).",
            errors: {
              "items.0.quantity": ["Stok Headphone Nirkabel Studio tidak mencukupi (tersisa 2)."],
            },
          },
          { status: 422 },
        ),
      ),
      http.get(`${BASE}/products`, () =>
        HttpResponse.json({
          data: [
            {
              ...mockProducts[0],
              stock: 2,
            },
          ],
        }),
      ),
    );

    render(
      <CartProvider>
        <SiteHeader />
        <CheckoutView />
      </CartProvider>,
    );

    await user.type(screen.getByLabelText(/Nama Lengkap/i), "Budi Santoso");
    await user.type(screen.getByLabelText(/Alamat Email/i), "budi@example.com");
    await user.click(screen.getByRole("button", { name: "Buat Pesanan" }));

    await waitFor(() => {
      expect(
        screen.getAllByText("Stok Headphone Nirkabel Studio tidak mencukupi (tersisa 2).").length,
      ).toBeGreaterThanOrEqual(1);
    });

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Buka keranjang (2 item)" })).toBeInTheDocument();
    });
  });
});
