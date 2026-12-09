import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CatalogView } from "@/features/catalog/CatalogView";
import { mockCategories, mockProducts } from "@/test/fixtures";

const replaceMock = vi.fn();
let currentSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => "/",
  useSearchParams: () => currentSearchParams,
}));

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/categories`, () => HttpResponse.json({ data: mockCategories })),
  http.get(`${BASE}/products`, ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get("search") ?? "";
    const category = url.searchParams.get("category") ?? "";
    const filtered = mockProducts.filter((product) => {
      const matchSearch =
        search === "" || product.name.toLowerCase().includes(search.toLowerCase());
      const matchCategory = category === "" || product.category?.slug === category;
      return matchSearch && matchCategory;
    });
    return HttpResponse.json({ data: filtered });
  }),
);

beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  replaceMock.mockReset();
  currentSearchParams = new URLSearchParams();
});
afterAll(() => server.close());

describe("CatalogView", () => {
  it("loads products, filters by debounced search and category, and syncs URL", async () => {
    const user = userEvent.setup();
    render(<CatalogView />);

    expect(await screen.findByText("Headphone Nirkabel Studio")).toBeInTheDocument();
    expect(screen.getByText("Earphone Nirkabel Flex")).toBeInTheDocument();

    const searchInput = screen.getByLabelText("Cari nama produk");
    await user.type(searchInput, "Earphone");

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/?search=Earphone", { scroll: false });
    });
    await waitFor(() => {
      expect(screen.queryByText("Headphone Nirkabel Studio")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Earphone Nirkabel Flex")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Hapus pencarian" }));
    await user.click(screen.getByRole("button", { name: "Perlengkapan Kerja" }));

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/?category=perlengkapan-kerja", { scroll: false });
    });
    expect(await screen.findByText("Pengisi Daya Nirkabel")).toBeInTheDocument();
  });

  it("shows empty state when no products match and resets filters", async () => {
    const user = userEvent.setup();
    render(<CatalogView />);

    await screen.findByText("Headphone Nirkabel Studio");

    const searchInput = screen.getByLabelText("Cari nama produk");
    await user.type(searchInput, "BarangTidakAda");

    expect(await screen.findByText("Produk tidak ditemukan")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset filter" }));
    expect(await screen.findByText("Headphone Nirkabel Studio")).toBeInTheDocument();
  });

  it("shows error state and retries fetching products", async () => {
    const user = userEvent.setup();
    let failFirst = true;

    server.use(
      http.get(`${BASE}/products`, () => {
        if (failFirst) {
          failFirst = false;
          return HttpResponse.json({ message: "Server sibuk" }, { status: 500 });
        }
        return HttpResponse.json({ data: mockProducts });
      }),
    );

    render(<CatalogView />);

    expect(await screen.findByText("Gagal memuat katalog")).toBeInTheDocument();
    expect(screen.getByText("Server sibuk")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(await screen.findByText("Headphone Nirkabel Studio")).toBeInTheDocument();
  });
});
