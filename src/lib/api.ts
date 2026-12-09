import type {
  Category,
  CategoryPayload,
  CheckoutPayload,
  Order,
  Product,
  ProductPayload,
} from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly errors: Record<string, string[]>;

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  getFieldError(field: string): string | undefined {
    const fieldErrors = this.errors[field];
    return fieldErrors?.[0];
  }
}

export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";
  return raw.replace(/\/+$/, "");
}

interface ErrorResponseBody {
  message?: unknown;
  errors?: unknown;
}

function parseValidationErrors(raw: unknown): Record<string, string[]> {
  if (typeof raw !== "object" || raw === null) {
    return {};
  }

  const parsed: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (Array.isArray(value)) {
      const messages = value.filter((item): item is string => typeof item === "string");
      if (messages.length > 0) {
        parsed[key] = messages;
      }
    }
  }
  return parsed;
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (
    init?.body !== undefined &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiError(0, "Tidak dapat terhubung ke server. Periksa koneksi Anda.");
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorBody =
      typeof payload === "object" && payload !== null ? (payload as ErrorResponseBody) : {};
    const message =
      typeof errorBody.message === "string" && errorBody.message.length > 0
        ? errorBody.message
        : `Permintaan gagal (${response.status}).`;
    const errors = parseValidationErrors(errorBody.errors);
    throw new ApiError(response.status, message, errors);
  }

  if (typeof payload !== "object" || payload === null || !("data" in payload)) {
    throw new ApiError(response.status, "Format respons server tidak valid.");
  }

  return (payload as { data: T }).data;
}

export async function fetchCategories(): Promise<Category[]> {
  return apiRequest<Category[]>("/categories");
}

export async function createAdminCategory(payload: CategoryPayload): Promise<Category> {
  return apiRequest<Category>("/admin/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminCategory(id: number, payload: CategoryPayload): Promise<Category> {
  return apiRequest<Category>(`/admin/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminCategory(id: number): Promise<{ deleted: boolean }> {
  return apiRequest<{ deleted: boolean }>(`/admin/categories/${id}`, {
    method: "DELETE",
  });
}

export async function fetchProducts(params?: {
  search?: string;
  category?: string;
}): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params?.search && params.search.trim() !== "") {
    query.set("search", params.search.trim());
  }
  if (params?.category && params.category.trim() !== "") {
    query.set("category", params.category.trim());
  }

  const suffix = query.toString();
  return apiRequest<Product[]>(suffix ? `/products?${suffix}` : "/products");
}

export async function fetchProduct(id: number | string): Promise<Product> {
  return apiRequest<Product>(`/products/${id}`);
}

export async function createOrder(payload: CheckoutPayload): Promise<Order> {
  return apiRequest<Order>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createAdminProduct(payload: ProductPayload): Promise<Product> {
  return apiRequest<Product>("/admin/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminProduct(id: number, payload: ProductPayload): Promise<Product> {
  return apiRequest<Product>(`/admin/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminProduct(id: number): Promise<{ deleted: boolean }> {
  return apiRequest<{ deleted: boolean }>(`/admin/products/${id}`, {
    method: "DELETE",
  });
}

export async function uploadAdminProductImage(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("image", file);

  return apiRequest<{ url: string }>("/admin/uploads/image", {
    method: "POST",
    body: formData,
  });
}

export async function fetchAdminOrders(): Promise<Order[]> {
  return apiRequest<Order[]>("/admin/orders");
}

export async function fetchAdminOrder(id: number | string): Promise<Order> {
  return apiRequest<Order>(`/admin/orders/${id}`);
}
