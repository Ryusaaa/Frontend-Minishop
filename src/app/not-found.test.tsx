import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFoundPage from "@/app/not-found";
import HomePage from "@/app/page";
import { AdminShell } from "@/components/layout/AdminShell";
import { resetNavigationMock } from "@/test/navigation";

describe("App shell pages", () => {
  it("renders NotFoundPage with link back to catalog", () => {
    render(<NotFoundPage />);
    expect(screen.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kembali ke katalog" })).toHaveAttribute("href", "/");
  });

  it("renders storefront header with Katalog and dedicated Halaman Admin button without Admin nav link", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: "MiniShop" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Katalog" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Halaman Admin" })).toHaveAttribute("href", "/admin");
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Katalog Produk" })).toBeInTheDocument();
  });

  it("renders dedicated AdminShell sidebar with Produk, Order, and Kembali ke Toko", () => {
    resetNavigationMock("/admin", "tab=orders");
    render(
      <AdminShell>
        <div>Konten Admin</div>
      </AdminShell>,
    );
    expect(screen.getAllByRole("link", { name: "Produk" })[0]).toHaveAttribute("href", "/admin");
    expect(screen.getAllByRole("link", { name: "Kategori" })[0]).toHaveAttribute(
      "href",
      "/admin?tab=categories",
    );
    expect(screen.getAllByRole("link", { name: "Order" })[0]).toHaveAttribute(
      "href",
      "/admin?tab=orders",
    );
    expect(screen.getAllByRole("link", { name: "Kembali ke Toko" })[0]).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.queryByRole("button", { name: /Buka keranjang/i })).not.toBeInTheDocument();
  });
});
