# Arsitektur Frontend MiniShop

## Struktur Fitur

Aplikasi menggunakan arsitektur feature-first di atas Next.js App Router:

- `src/app`: Entrypoint rute tipis (`HomePage`, `ProductDetailPage`, `CheckoutPage`, `AdminPage`, `AdminOrderDetailPage`, `NotFoundPage`). Rute yang membaca `useSearchParams()` dibungkus `<Suspense>` agar kompatibel dengan pre-rendering produksi Next.js.
- `src/components/layout`: Memisahkan navigasi toko (`SiteHeader` dengan link katalog, tombol langsung **Halaman Admin**, dan tombol **Keranjang**) dari layout admin (`AdminShell` dengan sidebar kiri sticky setinggi viewport untuk **Produk**, **Kategori**, **Order**, dan tombol **Kembali ke Toko**).
- `src/components/ui`: Primitif antarmuka reusable (`Button`, `Input` dengan penanda wajib `*`, `Chip`, `Badge`, `Modal` & `Drawer` berbasis React Portal, `Skeleton`, `EmptyState`, `QuantityStepper`, `Toast`, `ToastContext` notifikasi pop-up global) yang aksesibel (`aria-modal`, `Escape` handler, `role="alert"`, `focus-visible`) dan menghormati `prefers-reduced-motion`.
- `src/features/catalog`: Pencarian ter-debounce 300 ms, filter kategori tersinkron URL, kartu produk 4:5 dengan pengurangan stok real-time (`stock - cartQuantity`), dan halaman detail produk.
- `src/features/cart`: Reducer murni (`cartReducer.ts`), provider hydration-safe (`CartContext.tsx`) dengan motion particle terbang ke tombol keranjang header & animasi bump badge, serta drawer kanan (`CartDrawer.tsx`).
- `src/features/checkout`: Validasi input pelanggan bertanda `*`, pengiriman checkout, penanganan error stok per item dengan sinkronisasi ulang stok keranjang, dan layar konfirmasi order dengan animasi ceklis.
- `src/features/admin`: Tab manajemen produk (tabel dengan paginasi 5 item per halaman, modal tambah/edit standar dengan header & footer sticky, validasi reaktif per kolom, pemformatan input Rupiah live, picker media dengan pratinjau thumbnail & drag-and-drop upload file atau URL, penanda wajib `*`, animasi ceklis berhasil, dan modal konfirmasi hapus), manajemen kategori (CRUD penuh dengan proteksi hapus bila kategori masih dipakai), serta manajemen order (daftar dan halaman detail).
- `src/lib`: API client bertipe (`api.ts`) dan formatter `Intl` / pemformat ribuan Rupiah (`format.ts`).
- `src/hooks`: Hook reusable `useDebounce`, `useCart`, dan `useToast`.

## Alur Data

### API Client Terpusat (`src/lib/api.ts`)

1. Seluruh request melewati helper `apiRequest<T>` yang membaca `NEXT_PUBLIC_API_URL`, menyertakan header `Accept: application/json`, dan mengurai wrapper `{ "data": ... }`. Untuk payload `FormData` (upload gambar), `Content-Type` diserahkan ke browser agar boundary multipart terbentuk otomatis.
2. Kegagalan jaringan maupun respons HTTP non-2xx menghasilkan `ApiError` terstruktur yang membawa `status`, `message`, dan peta `errors` (`Record<string, string[]>`).
3. Komponen pemanggil menggunakan `error.getFieldError("nama_field")` untuk menempelkan pesan error backend langsung ke input atau item terkait.

### State Keranjang, Hydration Safety, & Stok Real-Time (`src/features/cart/`)

1. Reducer (`cartReducer.ts`) dan fungsi kalkulasi (`calculateItemSubtotal`, `calculateCartTotal`, `calculateCartItemCount`, `parseStoredCart`) bersifat murni sehingga mudah diuji tanpa DOM.
2. Pada render awal (SSR dan render klien pertama), `CartProvider` selalu mulai dengan `{ items: [], hydrated: false }` agar HTML server dan klien identik (bebas hydration mismatch).
3. Setelah mount (`useEffect`), isi `localStorage` (`minishop_cart_v1`) dibaca, divalidasi dengan `parseStoredCart`, dan di-dispatch lewat aksi `HYDRATE` yang mengaktifkan flag `hydrated: true`. Penulisan balik ke `localStorage` hanya berjalan setelah `hydrated === true`.
4. Komponen katalog (`ProductCard` dan `ProductDetailView`) menghitung sisa stok real-time (`Math.max(0, product.stock - cartQuantity)`) sehingga tampilan stok langsung berkurang setiap item ditambahkan dan pulih bila item dikurangi atau dihapus dari keranjang.
5. Jika checkout gagal dengan error stok `422`, `CheckoutView` memanggil `fetchProducts()` lalu `syncStock()` untuk menyesuaikan stok dan jumlah maksimum item di keranjang secara otomatis.

## Alasan Keputusan Desain

- **Tanpa Library UI Besar**: Komponen UI dibuat langsung dengan Tailwind CSS agar bundle tetap kecil, perilaku aksesibilitas modal/drawer terkendali penuh, dan animasi tetap ringan.
- **Isolasi Logic Murni**: Memisahkan `cartReducer`, `format.ts`, dan `api.ts` dari komponen React memudahkan pengujian unit dan MSW flow test melewati batas coverage 85% lines & branches.
- **Konfigurasi Build**: `next.config.ts` memakai `images.unoptimized: true` agar gambar eksternal maupun gambar hasil upload di `/storage/products/...` dapat dirender tanpa whitelist domain statis.
