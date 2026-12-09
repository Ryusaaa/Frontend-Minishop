import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AdminDashboardView } from "@/features/admin/AdminDashboardView";
import { AdminProductsView } from "@/features/admin/AdminProductsView";
import { mockCategories, mockOrder, mockProducts } from "@/test/fixtures";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/admin",
  useSearchParams: () => new URLSearchParams(),
}));

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/categories`, () => HttpResponse.json({ data: mockCategories })),
  http.get(`${BASE}/products`, () => HttpResponse.json({ data: mockProducts })),
  http.get(`${BASE}/admin/orders`, () => HttpResponse.json({ data: [mockOrder] })),
  http.post(`${BASE}/admin/products`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      {
        data: {
          id: 99,
          category_id: Number(body.category_id),
          category: mockCategories[0],
          name: String(body.name),
          description: String(body.description),
          price: Number(body.price),
          image_url: String(body.image_url),
          stock: Number(body.stock),
          created_at: "2026-12-09T10:00:00+00:00",
          updated_at: "2026-12-09T10:00:00+00:00",
        },
      },
      { status: 201 },
    );
  }),
  http.put(`${BASE}/admin/products/:id`, async ({ params, request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      data: {
        id: Number(params.id),
        category_id: Number(body.category_id),
        category: mockCategories[0],
        name: String(body.name),
        description: String(body.description),
        price: Number(body.price),
        image_url: String(body.image_url),
        stock: Number(body.stock),
        created_at: "2026-12-09T10:00:00+00:00",
        updated_at: "2026-12-09T10:00:00+00:00",
      },
    });
  }),
  http.delete(`${BASE}/admin/products/:id`, () => HttpResponse.json({ data: { deleted: true } })),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("AdminProductsView", () => {
  it("switches tabs in AdminDashboardView and handles error retry plus empty state", async () => {
    const user = userEvent.setup();
    let failOnce = true;

    server.use(
      http.get(`${BASE}/products`, () => {
        if (failOnce) {
          failOnce = false;
          return HttpResponse.json({ message: "Gagal ambil produk" }, { status: 500 });
        }
        return HttpResponse.json({ data: [] });
      }),
    );

    render(<AdminDashboardView />);

    expect(await screen.findByRole("heading", { name: "Gagal memuat produk" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(await screen.findByRole("heading", { name: "Belum ada produk" })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Order" }));
    expect(await screen.findByText("ORD-20261209-AB12CD")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Produk" }));
  });

  it("validates client form fields, creates product, and surfaces server 422 errors", async () => {
    const user = userEvent.setup();
    render(<AdminProductsView />);

    expect(await screen.findByText("Headphone Nirkabel Studio")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tambah Produk" }));
    await user.selectOptions(screen.getByLabelText("Kategori"), "");
    await user.click(screen.getByRole("button", { name: "Simpan Produk" }));

    expect(screen.getByText("Pilih kategori produk.")).toBeInTheDocument();
    expect(screen.getByText("Nama produk minimal 2 karakter.")).toBeInTheDocument();
    expect(screen.getByText("Deskripsi wajib diisi.")).toBeInTheDocument();
    expect(screen.getByText("Harga harus berupa bilangan bulat minimal 0.")).toBeInTheDocument();
    expect(screen.getByText("Stok harus berupa bilangan bulat minimal 0.")).toBeInTheDocument();
    expect(screen.getByText("Masukkan URL gambar yang valid.")).toBeInTheDocument();

    server.use(
      http.post(`${BASE}/admin/products`, () =>
        HttpResponse.json(
          {
            message: "Validasi gagal.",
            errors: { name: ["Nama produk sudah digunakan."] },
          },
          { status: 422 },
        ),
      ),
    );

    await user.selectOptions(screen.getByLabelText("Kategori"), "1");
    await user.type(screen.getByLabelText("Nama Produk"), "Monitor Baru");
    await user.type(screen.getByLabelText("Harga (Rupiah)"), "2500000");
    await user.type(screen.getByLabelText("Stok"), "6");
    await user.type(
      screen.getByLabelText("URL Gambar"),
      "https://cdn.dummyjson.com/product-images/home-decoration/table-lamp/1.webp",
    );
    await user.type(screen.getByLabelText("Deskripsi"), "Monitor tajam");
    await user.click(screen.getByRole("button", { name: "Simpan Produk" }));

    expect(await screen.findByText("Nama produk sudah digunakan.")).toBeInTheDocument();

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Simpan Produk" }));
    expect(await screen.findByText("Monitor Baru")).toBeInTheDocument();
  });

  it("edits product and handles delete failure then success", async () => {
    const user = userEvent.setup();
    render(<AdminProductsView />);

    await screen.findByText("Headphone Nirkabel Studio");

    await user.click(screen.getByRole("button", { name: "Edit Headphone Nirkabel Studio" }));
    const nameInput = screen.getByLabelText("Nama Produk");
    await user.clear(nameInput);
    await user.type(nameInput, "Headphone Studio Pro");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan" }));

    expect(await screen.findByText("Headphone Studio Pro")).toBeInTheDocument();

    server.use(
      http.delete(`${BASE}/admin/products/:id`, () =>
        HttpResponse.json({ message: "Tidak dapat menghapus produk." }, { status: 500 }),
      ),
    );

    await user.click(screen.getByRole("button", { name: "Hapus Headphone Studio Pro" }));
    expect(screen.getByRole("dialog", { name: "Hapus Produk" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hapus" }));
    expect(await screen.findByText("Tidak dapat menghapus produk.")).toBeInTheDocument();

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Hapus" }));
    await waitFor(() => {
      expect(screen.queryByText("Headphone Studio Pro")).not.toBeInTheDocument();
    });
  });
});
