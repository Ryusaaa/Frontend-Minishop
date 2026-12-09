# MiniShop Frontend

Aplikasi web storefront dan panel admin untuk **MiniShop** (Product Catalog & Cart) yang dibangun dengan Next.js App Router, TypeScript strict, dan Tailwind CSS.

## Tech Stack & Alasan Pemilihan

- **Next.js (App Router) & React 19**: Mendukung routing berbasis folder (`/`, `/products/[id]`, `/checkout`, `/admin`, `/admin/orders/[id]`), optimasi font Geist melalui `next/font`, dan build produksi yang ringan.
- **TypeScript (`strict` + `noUncheckedIndexedAccess`)**: Menjamin keamanan akses indeks array/dictionary, integrasi payload API tanpa `any`, serta deteksi bug tipe sebelum runtime.
- **Tailwind CSS v4 & `lucide-react`**: Utilitas CSS konsisten berbasis token desain editorial minimalis tanpa ketergantungan pada library UI besar.
- **Vitest, React Testing Library, & MSW**: Pengujian unit, komponen, dan alur pengguna terintegrasi dengan simulasi API HTTP nyata dan ambang coverage minimal 85% (lines dan branches).

## Prasyarat

- Node.js >= 20 dan npm
- Backend MiniShop API aktif (default `http://localhost:8000/api`) dengan `FRONTEND_URL=http://localhost:3000`

## Cara Menjalankan Lokal

```bash
npm install
cp .env.example .env.local
```

Pastikan `.env.local` mengarah ke backend lokal:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Jalankan server pengembangan:

```bash
npm run dev
```

Aplikasi berjalan di `http://localhost:3000`.

### Perintah Verifikasi & Build

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test:coverage
npm run build
```

## Struktur Folder

```text
src/
  app/
    admin/                  Halaman admin produk/order & detail order
    checkout/               Halaman form checkout & konfirmasi order
    products/[id]/          Halaman detail produk
    layout.tsx              Root layout dengan font Geist & CartProvider
    not-found.tsx           Halaman 404
    page.tsx                Halaman katalog utama
  components/
    layout/                 SiteHeader
    ui/                     Button, Input, Chip, Badge, Modal, Drawer, Skeleton, EmptyState, QuantityStepper, Toast
  features/
    admin/                  AdminDashboardView, AdminProductsView, ProductFormModal, DeleteProductModal, AdminOrdersView, AdminOrderDetailView
    cart/                   cartReducer, CartContext, CartDrawer
    catalog/                CatalogView, CatalogSkeleton, ProductCard, ProductDetailView
    checkout/               CheckoutView
  hooks/                    useCart, useDebounce
  lib/                      API client bertipe (api.ts), formatter Rupiah & tanggal (format.ts)
  types/                    Definisi tipe API (api.ts)
docs/
  ARCHITECTURE.md           Dokumentasi arsitektur fitur dan aliran data
```

## Alur Utama

1. **Katalog (`/`)**: Pencarian nama produk dengan debounce 300 ms dan filter chip kategori tersinkron ke URL (`?search=...&category=...`), dilengkapi skeleton loading, empty state, dan error state dengan tombol coba lagi.
2. **Detail Produk (`/products/[id]`)**: Menampilkan gambar rasio 4:5, deskripsi, harga Rupiah, status stok, dan stepper jumlah yang dibatasi sisa stok tersedia.
3. **Keranjang (`CartDrawer`)**: Dibuka dari header, menyimpan state di `localStorage` secara aman terhadap hydration SSR, menghitung subtotal dan total otomatis, membatasi penambahan saat stok tercapai, serta menampilkan motion animation (ikon terbang ke header & bump badge) saat item ditambahkan.
4. **Checkout (`/checkout`)**: Validasi form nama dan email, mengirim ke `POST /api/orders`, menyinkronkan keranjang bila server mengembalikan error stok 422 per item, serta menampilkan ringkasan order berhasil dan mengosongkan keranjang.
5. **Admin (`/admin`)**: Dapat diakses langsung dari tombol khusus **Halaman Admin** di header. Tab Produk menyediakan tabel CRUD (form dengan pemformatan harga Rupiah otomatis dan opsi input gambar via URL atau upload file ke backend) serta modal konfirmasi hapus, dan tab Order menyediakan daftar serta halaman detail `/admin/orders/[id]`.

## Keputusan Desain & UX

- **Editorial Minimalis (Light Mode)**: Latar putih hangat (`#FAFAF8`), border tipis 1px (`#E4E2DC`), tipografi Geist dengan dua bobot (`400` dan `600`), serta satu warna aksen hijau hutan yang dipakai hemat pada aksi utama.
- **Fokus Foto Produk**: Seluruh kartu dan detail memakai rasio `4:5` (`object-cover`) dengan transisi halus yang menghormati `prefers-reduced-motion`.
- **Header Ringkas**: Tanpa hero banner besar agar daftar produk langsung terlihat di viewport pertama.

## Known Limitations

- Halaman `/admin` belum dilindungi autentikasi/login (mengikuti spesifikasi backend tanpa auth).
- Validasi stok di keranjang lokal bersifat optimistik sampai pengguna menekan Checkout; bila stok berubah oleh pembeli lain, sinkronisasi ulang terjadi saat respons 422 dari server.
- Gambar produk mengandalkan URL eksternal sehingga ketersediaannya bergantung pada host gambar terkait.
