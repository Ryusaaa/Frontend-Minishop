import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ToastProvider } from "@/components/ui/ToastContext";
import { AdminDashboardView } from "@/features/admin/AdminDashboardView";
import { AdminProductsView } from "@/features/admin/AdminProductsView";
import { mockCategories, mockOrder, mockProducts } from "@/test/fixtures";
import { navigationState, resetNavigationMock } from "@/test/navigation";
import type { Product } from "@/types/api";

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/categories`, () => HttpResponse.json({ data: mockCategories })),
  http.get(`${BASE}/products`, () => HttpResponse.json({ data: mockProducts })),
  http.get(`${BASE}/admin/orders`, () => HttpResponse.json({ data: [mockOrder] })),
  http.post(`${BASE}/admin/uploads/image`, () =>
    HttpResponse.json(
      { data: { url: "http://localhost:8000/storage/products/uploaded.webp" } },
      { status: 201 },
    ),
  ),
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
beforeEach(() => {
  resetNavigationMock("/admin");
});
afterEach(() => {
  server.resetHandlers();
  resetNavigationMock("/admin");
});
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
    expect(navigationState.replace).toHaveBeenCalledWith("/admin?tab=orders", { scroll: false });
    resetNavigationMock("/admin", "tab=orders");
    render(<AdminDashboardView />);
    expect(await screen.findByText("ORD-20261209-AB12CD")).toBeInTheDocument();

    await user.click(screen.getAllByRole("tab", { name: "Kategori" })[0] as HTMLElement);
    expect(navigationState.replace).toHaveBeenCalledWith("/admin?tab=categories", {
      scroll: false,
    });
  });

  it("paginates products at 5 items per page", async () => {
    const user = userEvent.setup();
    const sevenProducts: Product[] = Array.from({ length: 7 }).map((_, index) => ({
      ...(mockProducts[0] as Product),
      id: index + 1,
      name: `Produk Halaman ${index + 1}`,
    }));

    server.use(http.get(`${BASE}/products`, () => HttpResponse.json({ data: sevenProducts })));

    render(<AdminProductsView />);

    expect(await screen.findByText("Produk Halaman 1")).toBeInTheDocument();
    expect(screen.getByText("Produk Halaman 5")).toBeInTheDocument();
    expect(screen.queryByText("Produk Halaman 6")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Halaman sebelumnya" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Halaman berikutnya" }));

    expect(screen.getByText("Produk Halaman 6")).toBeInTheDocument();
    expect(screen.getByText("Produk Halaman 7")).toBeInTheDocument();
    expect(screen.queryByText("Produk Halaman 1")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Halaman berikutnya" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Halaman sebelumnya" }));
    expect(screen.getByText("Produk Halaman 1")).toBeInTheDocument();
  });

  it("formats price as Rupiah, supports image file upload, and surfaces 422 errors", async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<AdminProductsView />);

    expect(await screen.findByText("Headphone Nirkabel Studio")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tambah Produk" }));
    await user.selectOptions(screen.getByLabelText(/Kategori/i), "");
    await user.click(screen.getByRole("button", { name: "Simpan Produk" }));

    expect(screen.getByText("Pilih kategori produk.")).toBeInTheDocument();
    expect(screen.getByText("Nama produk minimal 2 karakter.")).toBeInTheDocument();
    expect(screen.getByText("Deskripsi wajib diisi.")).toBeInTheDocument();
    expect(screen.getByText("Harga harus berupa bilangan bulat minimal 0.")).toBeInTheDocument();
    expect(screen.getByText("Stok harus berupa bilangan bulat minimal 0.")).toBeInTheDocument();
    expect(screen.getByText("Masukkan URL gambar yang valid.")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Kategori/i), "1");
    expect(screen.queryByText("Pilih kategori produk.")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText(/Nama Produk/i), "Monitor Baru");
    expect(screen.queryByText("Nama produk minimal 2 karakter.")).not.toBeInTheDocument();

    const priceInput = screen.getByLabelText(/Harga \(Rupiah\)/i);
    await user.type(priceInput, "2500000");
    expect(priceInput).toHaveValue("2.500.000");

    await user.type(screen.getByLabelText(/Stok/i), "6");
    await user.type(screen.getByLabelText(/Deskripsi/i), "Monitor tajam");

    await user.click(screen.getByRole("button", { name: "Upload File" }));
    const badFile = new File(["bad"], "doc.pdf", { type: "application/pdf" });
    server.use(
      http.post(`${BASE}/admin/uploads/image`, () =>
        HttpResponse.json(
          { message: "Validasi gagal.", errors: { image: ["File harus berupa gambar."] } },
          { status: 422 },
        ),
      ),
    );

    const fileInput = document.getElementById("product_image_file") as HTMLInputElement;
    await user.upload(fileInput, badFile);
    expect(await screen.findByText("File harus berupa gambar.")).toBeInTheDocument();

    server.resetHandlers();
    const goodFile = new File(["img"], "monitor.webp", { type: "image/webp" });
    await user.upload(fileInput, goodFile);
    expect(await screen.findByText("File terpilih: monitor.webp")).toBeInTheDocument();
    expect(screen.getByAltText("Pratinjau gambar produk")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Hapus gambar" }));
    expect(screen.queryByAltText("Pratinjau gambar produk")).not.toBeInTheDocument();

    await user.upload(fileInput, goodFile);
    expect(await screen.findByAltText("Pratinjau gambar produk")).toBeInTheDocument();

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

    await user.click(screen.getByRole("button", { name: "Simpan Produk" }));
    expect(await screen.findByText("Nama produk sudah digunakan.")).toBeInTheDocument();

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Simpan Produk" }));
    expect(await screen.findByText("Produk berhasil ditambahkan")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tutup" }));
    expect(await screen.findByText("Monitor Baru")).toBeInTheDocument();
  });

  it("edits product and handles delete failure then success", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <AdminProductsView />
      </ToastProvider>,
    );

    await screen.findByText("Headphone Nirkabel Studio");

    await user.click(screen.getByRole("button", { name: "Edit Headphone Nirkabel Studio" }));
    expect(screen.getByLabelText(/Harga \(Rupiah\)/i)).toHaveValue("1.450.000");

    const nameInput = screen.getByLabelText(/Nama Produk/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Headphone Studio Pro");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    expect(await screen.findByText("Perubahan produk berhasil disimpan")).toBeInTheDocument();
    expect(await screen.findByText("Perubahan produk disimpan")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tutup" }));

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
    expect(await screen.findByText("Produk dihapus")).toBeInTheDocument();
  });
});
