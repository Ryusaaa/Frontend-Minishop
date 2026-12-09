# AI Usage Documentation — MiniShop Frontend

## Tools AI yang Dipakai

- **Google Antigravity** (AI coding assistant)
- **Model**: Gemini 4 Hydrogen (High) dan Claude Opus 5.5 (Medium)

## Contoh Prompt Nyata untuk Bagian Krusial

### 1. Logic Kalkulasi Cart, Hydration Safety, & Arsitektur State (kutipan bagian 6.3 Arsitektur)

> - `src/app` (route), `src/components/ui` (Button, Input, Chip, Badge, Modal, Drawer, Skeleton, EmptyState, QuantityStepper), `src/features/{catalog,cart,checkout,admin}`, `src/lib` (API client bertipe, format rupiah), `src/hooks` (useDebounce, useCart).
> - API client tunggal bertipe dengan penanganan error terpusat (`ApiError` membawa pesan dan error validasi per field).
> - Cart: Context + `useReducer`, tersimpan di localStorage (aman untuk hydration). Reducer dan kalkulasi subtotal serta total berupa fungsi murni terpisah. Qty tidak boleh melebihi stok; tombol tambah nonaktif saat stok tercapai.

### 2. Arah Desain Editorial Minimalis (kutipan bagian 6.5 Arah desain)

> - Gaya editorial minimalis: latar putih hangat (misalnya `#FAFAF8`), teks hampir hitam, satu warna aksen yang tenang dan dipakai hemat. Tanpa gradient ungu atau biru, glassmorphism, glow, atau bayangan tebal. Pemisah memakai border tipis 1px.
> - Skala tipografi dan spasi konsisten (grid 4/8px), radius seragam (6-8px), maksimal dua bobot font. Tanpa emoji sebagai ikon. Copywriting singkat, natural, berbahasa Indonesia, tanpa slogan klise.
> - Foto produk menjadi fokus utama: rasio 4:5 konsisten, `object-cover`, hover halus. Transisi 150-200 ms, hormati `prefers-reduced-motion`.
> - Header ringkas (logo teks, pencarian, keranjang). Tanpa hero besar; katalog langsung terlihat.
> - Detail yang membuatnya terasa matang: format rupiah dengan `Intl`, toast singkat saat tambah ke keranjang, tombol disabled dengan alasan jelas, skeleton yang meniru layout asli, halaman 404. Tema terang saja. Kualitas lebih penting daripada banyaknya fitur.

## Ringkasan Kontribusi AI vs Tinjauan Manual

### Bagian yang Dibantu AI

- Scaffolding Next.js App Router, konfigurasi TypeScript strict (`noUncheckedIndexedAccess`), ESLint, Prettier, Tailwind v4 design tokens, Vitest + MSW, dan GitHub Actions CI.
- Pembuatan komponen UI aksesibel dengan penanda wajib `*`, portal `Modal` & `Drawer` terpusat dengan blur penuh, sistem notifikasi pop-up global (`ToastProvider` & `useToast`), pemisahan layout navbar storefront (`SiteHeader`) dan sidebar admin (`AdminShell`), API client bertipe (`ApiError` & upload gambar multipart), `cartReducer` murni + `CartContext` aman hydration dengan motion particle terbang ke keranjang, serta pengurangan stok real-time di sisi user.
- Implementasi halaman katalog (pencarian debounce tanpa tombol reset ganda), detail produk, checkout dengan animasi konfirmasi, serta panel admin produk (paginasi 5 item, modal form standar ber-footer sticky, input harga berformat Rupiah, upload file drag-and-drop/URL gambar, animasi ceklis berhasil), manajemen kategori penuh (CRUD), dan order.
- Penulisan unit test, component test, dan flow test menggunakan Vitest, React Testing Library, dan MSW.

### Bagian yang Ditinjau Manual

- Pemeriksaan visual pemisahan navbar user dan sidebar admin sticky, tata letak modal terpusat dengan backdrop blur penuh, tombol pindah halaman langsung, dan notifikasi pop-up aksi di browser.
- Verifikasi hydration `localStorage` keranjang, pengurangan stok real-time saat tambah ke keranjang hingga batas stok, animasi motion dan ceklis berhasil, pemformatan harga Rupiah, CRUD kategori, serta alur checkout dan upload gambar end-to-end ke backend.
- Pemeriksaan seluruh quality gate (`eslint --max-warnings 0`, `prettier --check`, `tsc --noEmit`, `vitest run --coverage`, `next build`), kesesuaian dokumentasi dengan study case PDF, dan pemindaian kode bebas komentar.
