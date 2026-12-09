import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import NotFoundPage from "@/app/not-found";
import HomePage from "@/app/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

describe("App shell pages", () => {
  it("renders NotFoundPage with link back to catalog", () => {
    render(<NotFoundPage />);
    expect(screen.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Kembali ke katalog" })).toHaveAttribute("href", "/");
  });

  it("renders HomePage header and catalog container", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: "MiniShop" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Katalog Produk" })).toBeInTheDocument();
  });
});
