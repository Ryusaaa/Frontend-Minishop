# Arsitektur Frontend MiniShop

## Struktur Fitur

Aplikasi menggunakan arsitektur feature-first di atas Next.js App Router:

- `src/app`: Entrypoint rute tipis yang merender komponen halaman (`HomePage`, `ProductDetailPage`, `CheckoutPage`, `AdminPage`, `AdminOrderDetailPage`, `NotFoundPage`). Rute yang membaca `useSearchParams()` dibungkus `<Suspense>` agar compatible dengan pre-rendering produksi Next.js.
- `src/components/ui`: Primitif antarmuka reusable (`Button`, `Input`, `Chip`, `Badge`, `Modal`, `Drawer`, `Skeleton`, `EmptyState`, `QuantityStepper`, `Toast`) dengan fokus aksesibilitas (`aria-modal`, `Escape` handler, `role="alert"`, `focus-visible`).
- `src/features/catalog`: Pencarian ter-debounce 300 ms, filter kategori tersinkron URL, kartu produk 4:5, dan halaman detail produk.
- `src/features/cart`: Reducer murni (`cartReducer.ts`), provider hydration-safe (`CartContext.tsx`) dengan motion particle terbang ke tombol keranjang header & animasi bump badge (`prefers-reduced-motion` respected), serta drawer kanan (`CartDrawer.tsx`).
- `src/features/checkout`: Validasi input pelanggan, pengiriman checkout, penanganan error stok per item dengan sinkronisasi ulang stok keranjang, dan layar konfirmasi order.
- `src/features/admin`: Tab manajemen produk (tabel, modal tambah/edit dengan pemformatan input Rupiah live, pilihan sumber gambar via URL atau upload file multipart, error 422 per field, serta modal konfirmasi hapus) dan manajemen order (daftar dan halaman detail).
- `src/lib`: API client bertipe (`api.ts`) dan formatter `Intl` (`format.ts`).
- `src/hooks`: Hook reusable `useDebounce` dan `useCart`.

## Alur Data

### API Client Terpusat (`src/lib/api.ts`)

1. Seluruh request melewati helper `apiRequest<T>` yang membaca `NEXT_PUBLIC_API_URL`, menyertakan header `Accept: application/json`, dan mengurai wrapper `{ "data": ... }`.
2. Kegagalan jaringan maupun respons HTTP non-2xx menghasilkan `ApiError` terstruktur yang membawa `status`, `message`, dan peta `errors` (`Record<string, string[]>`).
3. Komponen pemanggil menggunakan `error.getFieldError("nama_field")` untuk menempelkan pesan error backend langsung ke input atau item terkait.

### State Keranjang & Hydration Safety (`src/features/cart/`)

1. Reducer (`cartReducer.ts`) dan fungsi kalkulasi (`calculateItemSubtotal`, `calculateCartTotal`, `calculateCartItemCount`, `parseStoredCart`) bersifat murni sehingga mudah diuji tanpa DOM.
2. Pada render awal (SSR dan render klien pertama), `CartProvider` selalu mulai dengan `{ items: [], hydrated: false }` agar HTML server dan klien identik (bebas hydration mismatch).
3. Setelah mount (`useEffect`), isi `localStorage` (`minishop_cart_v1`) dibaca, divalidasi dengan `parseStoredCart`, dan di-dispatch lewat aksi `HYDRATE` yang mengaktifkan flag `hydrated: true`. Penulisan balik ke `localStorage` hanya berjalan setelah `hydrated === true`.
4. Jika checkout gagal dengan error stok `422`, `CheckoutView` memanggil `fetchProducts()` lalu `syncStock()` untuk menyesuaikan stok dan jumlah maksimum item di keranjang secara otomatis.

## Alasan Keputusan Desain

- **Tanpa Library UI Besar**: Komponen UI dibuat langsung dengan Tailwind CSS agar bundle tetap kecil, perilaku aksesibilitas modal/drawer terkendali penuh, dan gaya visual konsisten dengan arah editorial minimalis.
- **Isolasi Logic Murni**: Memisahkan `cartReducer` dan `api.ts` dari komponen React memudahkan pengujian unit dan MSW flow test hingga melewati batas coverage 85% lines & branches.
- **Konfigurasi Build**: `next.config.ts` memakai `images.unoptimized: true` agar gambar eksternal yang dimasukkan admin dari domain mana pun tetap tampil tanpa daftar whitelist host statis.
