import { formatRupiah } from "@/lib/format";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-fg">MiniShop</h1>
      <p className="mt-2 text-sm text-fg-muted">
        Katalog produk kurasi siap pakai mulai {formatRupiah(95000)}.
      </p>
    </main>
  );
}
