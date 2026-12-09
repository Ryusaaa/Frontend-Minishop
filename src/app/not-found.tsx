import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <p className="font-mono text-sm font-semibold text-fg-muted">404</p>
        <h1 className="mt-2 text-xl font-semibold text-fg">Halaman tidak ditemukan</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Halaman atau produk yang Anda cari tidak tersedia.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-10 items-center rounded-[6px] bg-accent px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover motion-reduce:transition-none"
        >
          Kembali ke katalog
        </Link>
      </main>
    </div>
  );
}
