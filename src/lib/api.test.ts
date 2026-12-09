import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  ApiError,
  createAdminCategory,
  createAdminProduct,
  createOrder,
  deleteAdminCategory,
  deleteAdminProduct,
  fetchAdminOrder,
  fetchAdminOrders,
  fetchCategories,
  fetchProduct,
  fetchProducts,
  getApiBaseUrl,
  updateAdminCategory,
  updateAdminProduct,
  uploadAdminProductImage,
} from "@/lib/api";
import { mockCategories, mockOrder, mockProducts } from "@/test/fixtures";

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/categories`, () => HttpResponse.json({ data: mockCategories })),
  http.post(`${BASE}/admin/categories`, () =>
    HttpResponse.json({ data: mockCategories[0] }, { status: 201 }),
  ),
  http.put(`${BASE}/admin/categories/:id`, () => HttpResponse.json({ data: mockCategories[0] })),
  http.delete(`${BASE}/admin/categories/:id`, () => HttpResponse.json({ data: { deleted: true } })),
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
  http.get(`${BASE}/products/:id`, ({ params }) => {
    const found = mockProducts.find((item) => item.id === Number(params.id));
    if (!found) {
      return HttpResponse.json({ message: "Produk tidak ditemukan." }, { status: 404 });
    }
    return HttpResponse.json({ data: found });
  }),
  http.post(`${BASE}/orders`, () => HttpResponse.json({ data: mockOrder }, { status: 201 })),
  http.post(`${BASE}/admin/products`, () =>
    HttpResponse.json({ data: mockProducts[0] }, { status: 201 }),
  ),
  http.put(`${BASE}/admin/products/:id`, () => HttpResponse.json({ data: mockProducts[0] })),
  http.delete(`${BASE}/admin/products/:id`, () => HttpResponse.json({ data: { deleted: true } })),
  http.post(`${BASE}/admin/uploads/image`, () =>
    HttpResponse.json(
      { data: { url: "http://localhost:8000/storage/products/lamp.webp" } },
      { status: 201 },
    ),
  ),
  http.get(`${BASE}/admin/orders`, () => HttpResponse.json({ data: [mockOrder] })),
  http.get(`${BASE}/admin/orders/:id`, () => HttpResponse.json({ data: mockOrder })),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("api client", () => {
  it("resolves base url without trailing slash", () => {
    expect(getApiBaseUrl()).toBe("http://localhost:8000/api");
  });

  it("fetches categories, products with query params, product detail, and admin resources", async () => {
    const categories = await fetchCategories();
    expect(categories).toHaveLength(3);

    const createdCategory = await createAdminCategory({ name: "Elektronik" });
    expect(createdCategory.id).toBe(1);

    const updatedCategory = await updateAdminCategory(1, { name: "Elektronik" });
    expect(updatedCategory.id).toBe(1);

    const deletedCategory = await deleteAdminCategory(1);
    expect(deletedCategory.deleted).toBe(true);

    const filtered = await fetchProducts({ search: "headphone", category: "elektronik" });
    expect(filtered).toHaveLength(1);

    const all = await fetchProducts();
    expect(all).toHaveLength(3);

    const detail = await fetchProduct(1);
    expect(detail.name).toBe("Headphone Nirkabel Studio");

    const order = await createOrder({
      customer_name: "Budi",
      customer_email: "budi@example.com",
      items: [{ product_id: 1, quantity: 2 }],
    });
    expect(order.order_number).toBe("ORD-20261209-AB12CD");

    const created = await createAdminProduct({
      category_id: 1,
      name: "Monitor",
      description: "IPS",
      price: 1000000,
      image_url: "https://example.com/a.webp",
      stock: 5,
    });
    expect(created.id).toBe(1);

    const updated = await updateAdminProduct(1, {
      category_id: 1,
      name: "Monitor",
      description: "IPS",
      price: 1000000,
      image_url: "https://example.com/a.webp",
      stock: 5,
    });
    expect(updated.id).toBe(1);

    const deleted = await deleteAdminProduct(1);
    expect(deleted.deleted).toBe(true);

    const file = new File(["img"], "lamp.webp", { type: "image/webp" });
    const uploaded = await uploadAdminProductImage(file);
    expect(uploaded.url).toBe("http://localhost:8000/storage/products/lamp.webp");

    const orders = await fetchAdminOrders();
    expect(orders).toHaveLength(1);

    const orderDetail = await fetchAdminOrder(1);
    expect(orderDetail.id).toBe(1);
  });

  it("throws ApiError with field errors on 422", async () => {
    server.use(
      http.post(`${BASE}/orders`, () =>
        HttpResponse.json(
          {
            message: "Validasi gagal.",
            errors: {
              customer_email: ["Email tidak valid."],
              "items.0.quantity": ["Stok habis."],
            },
          },
          { status: 422 },
        ),
      ),
    );

    await expect(
      createOrder({
        customer_name: "Budi",
        customer_email: "bad",
        items: [{ product_id: 1, quantity: 99 }],
      }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 422,
      message: "Validasi gagal.",
    });

    try {
      await createOrder({
        customer_name: "Budi",
        customer_email: "bad",
        items: [{ product_id: 1, quantity: 99 }],
      });
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      if (error instanceof ApiError) {
        expect(error.getFieldError("customer_email")).toBe("Email tidak valid.");
        expect(error.getFieldError("items.0.quantity")).toBe("Stok habis.");
        expect(error.getFieldError("missing")).toBeUndefined();
      }
    }
  });

  it("throws ApiError on 404 and handles invalid JSON error responses", async () => {
    await expect(fetchProduct(999)).rejects.toMatchObject({
      status: 404,
      message: "Produk tidak ditemukan.",
    });

    server.use(
      http.get(`${BASE}/categories`, () => new HttpResponse("Server crash", { status: 500 })),
    );
    await expect(fetchCategories()).rejects.toMatchObject({
      status: 500,
      message: "Permintaan gagal (500).",
    });
  });

  it("throws ApiError on network error or missing data wrapper", async () => {
    server.use(http.get(`${BASE}/categories`, () => HttpResponse.error()));
    await expect(fetchCategories()).rejects.toMatchObject({
      status: 0,
    });

    server.use(http.get(`${BASE}/categories`, () => HttpResponse.json({ ok: true })));
    await expect(fetchCategories()).rejects.toMatchObject({
      message: "Format respons server tidak valid.",
    });
  });
});
