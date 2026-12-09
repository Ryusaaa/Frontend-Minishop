import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { AdminOrderDetailView } from "@/features/admin/AdminOrderDetailView";
import { AdminOrdersView } from "@/features/admin/AdminOrdersView";
import { mockOrder } from "@/test/fixtures";

const BASE = "http://localhost:8000/api";

const server = setupServer(
  http.get(`${BASE}/admin/orders`, () => HttpResponse.json({ data: [mockOrder] })),
  http.get(`${BASE}/admin/orders/:id`, ({ params }) => {
    if (params.id === "1") {
      return HttpResponse.json({ data: mockOrder });
    }
    return HttpResponse.json({ message: "Order tidak ditemukan." }, { status: 404 });
  }),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("AdminOrdersView", () => {
  it("renders order list with link to detail", async () => {
    render(<AdminOrdersView />);

    expect(await screen.findByText("ORD-20261209-AB12CD")).toBeInTheDocument();
    expect(screen.getByText("Budi Santoso")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Detail" })).toHaveAttribute("href", "/admin/orders/1");
  });

  it("retries on error and renders empty state", async () => {
    const user = userEvent.setup();
    let failOnce = true;
    server.use(
      http.get(`${BASE}/admin/orders`, () => {
        if (failOnce) {
          failOnce = false;
          return HttpResponse.json({ message: "Server sibuk" }, { status: 500 });
        }
        return HttpResponse.json({ data: [] });
      }),
    );

    render(<AdminOrdersView />);
    expect(await screen.findByRole("heading", { name: "Gagal memuat order" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(await screen.findByRole("heading", { name: "Belum ada pesanan" })).toBeInTheDocument();
  });
});

describe("AdminOrderDetailView", () => {
  it("renders order detail items", async () => {
    render(<AdminOrderDetailView orderId="1" />);

    expect(await screen.findByRole("heading", { name: "ORD-20261209-AB12CD" })).toBeInTheDocument();
    expect(screen.getByText("Headphone Nirkabel Studio")).toBeInTheDocument();
  });

  it("renders 404 state when order is not found", async () => {
    render(<AdminOrderDetailView orderId="999" />);
    expect(
      await screen.findByRole("heading", { name: "Order tidak ditemukan" }),
    ).toBeInTheDocument();
  });

  it("retries on transient server error", async () => {
    const user = userEvent.setup();
    let failOnce = true;
    server.use(
      http.get(`${BASE}/admin/orders/:id`, () => {
        if (failOnce) {
          failOnce = false;
          return HttpResponse.json({ message: "Gangguan sementara" }, { status: 500 });
        }
        return HttpResponse.json({ data: mockOrder });
      }),
    );

    render(<AdminOrderDetailView orderId="1" />);
    expect(await screen.findByRole("heading", { name: "Gagal memuat order" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(await screen.findByRole("heading", { name: "ORD-20261209-AB12CD" })).toBeInTheDocument();
  });
});
