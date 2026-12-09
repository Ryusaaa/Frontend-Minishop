import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { AdminCategoriesView } from "@/features/admin/AdminCategoriesView";
import { mockCategories } from "@/test/fixtures";

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/categories`, () =>
    HttpResponse.json({
      data: [
        { ...mockCategories[0], products_count: 3 },
        { ...mockCategories[1], products_count: 0 },
      ],
    }),
  ),
  http.post(`${BASE}/admin/categories`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      {
        data: {
          id: 10,
          name: String(body.name),
          slug: String(body.slug ?? "audio-studio"),
          products_count: 0,
        },
      },
      { status: 201 },
    );
  }),
  http.put(`${BASE}/admin/categories/:id`, async ({ params, request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      data: {
        id: Number(params.id),
        name: String(body.name),
        slug: String(body.slug ?? "elektronik"),
        products_count: 3,
      },
    });
  }),
  http.delete(`${BASE}/admin/categories/:id`, () => HttpResponse.json({ data: { deleted: true } })),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("AdminCategoriesView", () => {
  it("handles error retry and empty state", async () => {
    const user = userEvent.setup();
    let failOnce = true;

    server.use(
      http.get(`${BASE}/categories`, () => {
        if (failOnce) {
          failOnce = false;
          return HttpResponse.json({ message: "Gagal memuat kategori" }, { status: 500 });
        }
        return HttpResponse.json({ data: [] });
      }),
    );

    render(<AdminCategoriesView />);
    expect(
      await screen.findByRole("heading", { name: "Gagal memuat kategori" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(await screen.findByRole("heading", { name: "Belum ada kategori" })).toBeInTheDocument();
  });

  it("validates, creates with 422 fallback, edits, and deletes categories", async () => {
    const user = userEvent.setup();
    render(<AdminCategoriesView />);

    expect(await screen.findByText("Elektronik")).toBeInTheDocument();
    expect(screen.getByText("3 produk")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tambah Kategori" }));
    await user.click(screen.getByRole("button", { name: "Simpan Kategori" }));
    expect(screen.getByText("Nama kategori minimal 2 karakter.")).toBeInTheDocument();

    server.use(
      http.post(`${BASE}/admin/categories`, () =>
        HttpResponse.json(
          { message: "Validasi gagal.", errors: { slug: ["Slug sudah digunakan."] } },
          { status: 422 },
        ),
      ),
    );

    await user.type(screen.getByLabelText(/Nama Kategori/i), "Audio Studio");
    await user.type(screen.getByLabelText(/Slug/i), "audio-studio");
    await user.click(screen.getByRole("button", { name: "Simpan Kategori" }));
    expect(await screen.findByText("Slug sudah digunakan.")).toBeInTheDocument();

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Simpan Kategori" }));
    expect(await screen.findByText("Kategori berhasil ditambahkan")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tutup" }));
    expect(await screen.findByText("Audio Studio")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit Audio Studio" }));
    const nameInput = screen.getByLabelText(/Nama Kategori/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Audio Pro");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    expect(await screen.findByText("Perubahan kategori berhasil disimpan")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tutup" }));
    expect(await screen.findByText("Audio Pro")).toBeInTheDocument();

    server.use(
      http.delete(`${BASE}/admin/categories/:id`, () =>
        HttpResponse.json(
          {
            message: "Kategori masih digunakan.",
            errors: {
              category: ["Kategori tidak dapat dihapus karena masih digunakan oleh produk."],
            },
          },
          { status: 422 },
        ),
      ),
    );

    await user.click(screen.getByRole("button", { name: "Hapus Audio Pro" }));
    await user.click(screen.getByRole("button", { name: "Hapus" }));
    expect(
      await screen.findByText("Kategori tidak dapat dihapus karena masih digunakan oleh produk."),
    ).toBeInTheDocument();

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Hapus" }));
    await waitFor(() => {
      expect(screen.queryByText("Audio Pro")).not.toBeInTheDocument();
    });
  });
});
