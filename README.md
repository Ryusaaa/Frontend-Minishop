# MiniShop Frontend

Aplikasi web storefront dan panel admin untuk **MiniShop** (_Product Catalog & Cart_) yang dibangun dengan Next.js App Router, TypeScript strict, dan Tailwind CSS.

- **Repository Frontend**: https://github.com/Ryusaaa/Frontend-Minishop.git
- **Repository Backend**: https://github.com/Ryusaaa/Backend-Minishop.git

## Overview Aplikasi

MiniShop menyediakan pengalaman belanja berbasis web dengan dua area antarmuka yang dipisahkan secara jelas:

1. **Halaman User / Storefront** (`/`, `/products/[id]`, `/checkout`): Navbar toko ringkas berisi katalog produk, pencarian ter-debounce 300 ms, filter kategori tersinkron URL, pengurangan tampilan stok secara real-time saat produk ditambahkan ke keranjang, animasi motion ke tombol keranjang, drawer keranjang persisten di `localStorage`, dan alur checkout hingga konfirmasi order.
2. **Halaman Admin** (`/admin`, `/admin/orders/[id]`): Sidebar admin terpisah dari navbar toko untuk mengelola produk (tambah, edit, hapus dengan validasi dan unggah gambar via URL maupun file) serta memantau daftar dan detail order pelanggan.

## Tech Stack & Alasan Pemilihan

- **Next.js (App Router) & React 19**: Routing berbasis folder (`/`, `/products/[id]`, `/checkout`, `/admin`, `/admin/orders/[id]`), pemisahan layout toko dan sidebar admin, serta optimasi font Geist via `next/font`.
- **TypeScript (`strict` + `noUncheckedIndexedAccess`)**: Menjaga keamanan tipe seluruh response API, reducer keranjang, dan akses indeks array tanpa `any` maupun non-null assertion.
- **Tailwind CSS v4 & `lucide-react`**: Token desain editorial minimalis dengan CSS animasi terstruktur yang menghormati `prefers-reduced-motion`, tanpa library UI besar.
- **Vitest, React Testing Library, & MSW**: Pengujian unit, komponen, dan alur pengguna dengan simulasi API HTTP nyata dan ambang coverage minimum 85% (lines dan branches).

## Prasyarat

- Node.js >= 20 dan npm
- Backend MiniShop API berjalan di `http://localhost:8000/api` (dengan `FRONTEND_URL=http://localhost:3000` dan database sudah di-migrate + seed agar katalog memiliki 4 kategori dan 10 produk awal)

## Cara Menjalankan Lokal

1. Pastikan backend sudah berjalan dan database sudah di-seed dari repo backend (`php artisan migrate --seed`, `php artisan storage:link`, `php artisan serve`).
2. Pasang dependensi frontend dan siapkan environment:

```bash
npm install
cp .env.example .env.local
```

3. Pastikan `.env.local` mengarah ke backend lokal:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

4. Jalankan server pengembangan:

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

## Daftar Endpoint API yang Digunakan

Base URL: `NEXT_PUBLIC_API_URL` (default `http://localhost:8000/api`).

| Method   | Path                          | Keterangan            | Contoh Request / Response Singkat                                                                                                                                                                            |
| -------- | ----------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`    | `/categories`                 | Daftar kategori       | Response `200`: `{ "data": [{ "id": 1, "name": "Elektronik", "slug": "elektronik" }] }`                                                                                                                      |
| `GET`    | `/products?search=&category=` | Daftar produk terbaru | Response `200`: `{ "data": [{ "id": 1, "name": "...", "price": 1450000, "stock": 12 }] }`                                                                                                                    |
| `GET`    | `/products/{id}`              | Detail produk         | Response `200`: `{ "data": { "id": 1, "name": "...", "description": "..." } }`                                                                                                                               |
| `POST`   | `/orders`                     | Checkout order        | Request: `{ "customer_name": "Budi", "customer_email": "budi@example.com", "items": [{ "product_id": 1, "quantity": 2 }] }` -> Response `201`: `{ "data": { "order_number": "ORD-...", "total": 2900000 } }` |
| `POST`   | `/admin/categories`           | Tambah kategori       | Request: `{ "name": "Audio Studio", "slug": "audio-studio" }` -> Response `201`                                                                                                                              |
| `PUT`    | `/admin/categories/{id}`      | Ubah kategori         | Request body sama dengan `POST /admin/categories` -> Response `200`                                                                                                                                          |
| `DELETE` | `/admin/categories/{id}`      | Hapus kategori        | Response `200`: `{ "data": { "deleted": true } }` (ditolak `422` jika masih ada produk)                                                                                                                      |
| `POST`   | `/admin/products`             | Tambah produk         | Request: `{ "category_id": 1, "name": "...", "description": "...", "price": 345000, "image_url": "https://...", "stock": 10 }` -> Response `201`                                                             |
| `PUT`    | `/admin/products/{id}`        | Ubah produk           | Request body sama dengan `POST /admin/products` -> Response `200`                                                                                                                                            |
| `DELETE` | `/admin/products/{id}`        | Hapus produk          | Response `200`: `{ "data": { "deleted": true } }`                                                                                                                                                            |
| `POST`   | `/admin/uploads/image`        | Unggah file gambar    | Request `multipart/form-data` field `image` -> Response `201`: `{ "data": { "url": "http://localhost:8000/storage/products/..." } }`                                                                         |
| `GET`    | `/admin/orders`               | Daftar order admin    | Response `200`: `{ "data": [{ "id": 1, "order_number": "ORD-...", "items": [...] }] }`                                                                                                                       |
| `GET`    | `/admin/orders/{id}`          | Detail order admin    | Response `200`: `{ "data": { "id": 1, "order_number": "ORD-...", "items": [...] } }`                                                                                                                         |

## Struktur Folder

```text
src/
  app/
    admin/                  Halaman admin produk/order & detail order (memakai AdminShell)
    checkout/               Halaman form checkout & konfirmasi order
    products/[id]/          Halaman detail produk
    layout.tsx              Root layout dengan font Geist & CartProvider
    not-found.tsx           Halaman 404
    page.tsx                Halaman katalog utama
  components/
    layout/                 SiteHeader (navbar user), AdminShell (sidebar admin)
    ui/                     Button, Input, Chip, Badge, Modal, Drawer, Skeleton, EmptyState, QuantityStepper, Toast
  features/
    admin/                  AdminDashboardView, AdminProductsView, ProductFormModal, DeleteProductModal, AdminCategoriesView, CategoryFormModal, DeleteCategoryModal, AdminOrdersView, AdminOrderDetailView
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

1. **Katalog (`/`)**: Pencarian nama produk dengan debounce 300 ms dan filter chip kategori tersinkron ke URL (`?search=...&category=...`), dengan animasi masuk bertahap, skeleton loading, empty state, dan error state dengan tombol coba lagi.
2. **Stok Real-Time & Animasi Keranjang**: Saat user menambah produk ke keranjang dari katalog maupun halaman detail (`/products/[id]`), stok tersisa pada kartu/detail langsung berkurang secara real-time (`stock - cartQuantity`), diikuti animasi ikon terbang ke tombol keranjang header, animasi bump badge, serta notifikasi singkat.
3. **Keranjang (`CartDrawer`)**: Dibuka dari header toko, menyimpan state di `localStorage` secara aman terhadap hydration SSR, menghitung subtotal dan total otomatis, dan menonaktifkan penambahan saat batas stok tercapai.
4. **Checkout (`/checkout`)**: Form nama dan email bertanda wajib `*` dengan validasi klien & server, mengirim ke `POST /api/orders`, menyinkronkan keranjang bila server mengembalikan error stok `422` per item, serta menampilkan halaman konfirmasi dengan animasi ceklis berhasil lalu mengosongkan keranjang.
5. **Admin (`/admin`)**: Diakses melalui tombol khusus **Halaman Admin** di navbar toko dan tampil dengan sidebar admin sticky terpisah (**Produk**, **Kategori**, **Order**, serta tombol **Kembali ke Toko** yang selalu terlihat). Tab Produk memakai paginasi 5 produk per halaman, modal form standar ber-footer sticky (scroll lock, fokus otomatis, validasi langsung, tanda wajib `*`, pemformatan harga Rupiah `1.450.000`, picker foto dengan pratinjau kotak & drag-and-drop **Upload File** atau **URL Gambar**, serta animasi ceklis berhasil); tab Kategori menyediakan CRUD kategori lengkap.

## Keputusan Desain & UX

- **Pemisahan Navigasi Toko vs Admin**: Navbar toko hanya menampilkan navigasi belanja, tombol langsung ke admin, dan keranjang; sementara area admin memakai sidebar khusus tanpa elemen keranjang agar konteks kerja tetap fokus.
- **Editorial Minimalis (Light Mode)**: Latar putih hangat (`#FAFAF8`), border tipis 1px (`#E4E2DC`), tipografi Geist dua bobot (`400` dan `600`), aksen hijau hutan yang dipakai hemat, serta animasi mikro halus yang menghormati `prefers-reduced-motion`.
- **Fokus Foto Produk**: Rasio `4:5` konsisten (`object-cover`) tanpa hero banner besar sehingga katalog langsung terlihat.

## Known Limitations

- Halaman `/admin` belum memiliki autentikasi/login (mengikuti spesifikasi backend tanpa auth).
- Validasi stok lokal di keranjang bersifat optimistik hingga checkout; jika stok berkurang karena pembeli lain, sinkronisasi ulang terjadi saat respons `422` dari server.
- Gambar produk yang memakai URL eksternal bergantung pada ketersediaan host sumbernya, sedangkan file upload lokal disimpan di disk `public` backend.
