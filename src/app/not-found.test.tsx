import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFoundPage from "@/app/not-found";
import HomePage from "@/app/page";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { resetNavigationMock } from "@/test/navigation";

describe("App shell pages", () => {
  it("renders NotFoundPage with link back to catalog", () => {
    render(<NotFoundPage />);
    expect(screen.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kembali ke katalog" })).toHaveAttribute("href", "/");
  });

  it("renders HomePage header with dedicated Halaman Admin button", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: "MiniShop" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Halaman Admin" })).toHaveAttribute("href", "/admin");
    expect(screen.getByRole("heading", { name: "Katalog Produk" })).toBeInTheDocument();
  });

  it("renders Lihat Katalog button in header when on admin page", () => {
    resetNavigationMock("/admin");
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Lihat Katalog" })).toHaveAttribute("href", "/");
  });
});
