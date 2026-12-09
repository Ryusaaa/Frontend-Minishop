import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ProductDetailView } from "@/features/catalog/ProductDetailView";
import { mockProducts } from "@/test/fixtures";

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/products/:id`, ({ params }) => {
    const found = mockProducts.find((item) => item.id === Number(params.id));
    if (!found) {
      return HttpResponse.json({ message: "Produk tidak ditemukan." }, { status: 404 });
    }
    return HttpResponse.json({ data: found });
  }),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("ProductDetailView", () => {
  it("loads product detail, updates quantity, and invokes onAddToCart", async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();

    render(<ProductDetailView productId="1" cartQuantity={1} onAddToCart={onAddToCart} />);

    expect(
      await screen.findByRole("heading", { name: "Headphone Nirkabel Studio" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/1 item sudah di keranjang/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tambah jumlah produk" }));
    await user.click(screen.getByRole("button", { name: "Tambah ke keranjang" }));

    expect(onAddToCart).toHaveBeenCalledWith(mockProducts[0], 2);
  });

  it("disables controls when cart reaches stock or product is out of stock", async () => {
    const { rerender } = render(<ProductDetailView productId="2" cartQuantity={2} />);

    expect(
      await screen.findByRole("heading", { name: "Earphone Nirkabel Flex" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Batas stok tercapai" })).toBeDisabled();

    rerender(<ProductDetailView productId="3" />);
    expect(
      await screen.findByRole("heading", { name: "Pengisi Daya Nirkabel" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Stok habis" })).toBeDisabled();
  });

  it("renders 404 state and retries on transient server error", async () => {
    const user = userEvent.setup();
    render(<ProductDetailView productId="999" />);

    expect(
      await screen.findByRole("heading", { name: "Produk tidak ditemukan" }),
    ).toBeInTheDocument();

    let failOnce = true;
    server.use(
      http.get(`${BASE}/products/:id`, () => {
        if (failOnce) {
          failOnce = false;
          return HttpResponse.json({ message: "Gangguan sementara" }, { status: 500 });
        }
        return HttpResponse.json({ data: mockProducts[0] });
      }),
    );

    render(<ProductDetailView productId="1" />);
    expect(await screen.findByRole("heading", { name: "Gagal memuat produk" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(
      await screen.findByRole("heading", { name: "Headphone Nirkabel Studio" }),
    ).toBeInTheDocument();
  });
});
