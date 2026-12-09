import type { Category, Order, Product } from "@/types/api";

export const mockCategories: Category[] = [
  { id: 1, name: "Elektronik", slug: "elektronik" },
  { id: 2, name: "Perlengkapan Kerja", slug: "perlengkapan-kerja" },
  { id: 3, name: "Rumah & Dapur", slug: "rumah-dapur" },
];

export const mockProducts: Product[] = [
  {
    id: 1,
    category_id: 1,
    category: mockCategories[0],
    name: "Headphone Nirkabel Studio",
    description: "Headphone nyaman dengan peredam bising aktif.",
    price: 1450000,
    image_url:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp",
    stock: 10,
    created_at: "2026-12-09T08:00:00+00:00",
    updated_at: "2026-12-09T08:00:00+00:00",
  },
  {
    id: 2,
    category_id: 1,
    category: mockCategories[0],
    name: "Earphone Nirkabel Flex",
    description: "Earphone ringan dengan baterai 12 jam.",
    price: 680000,
    image_url:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/beats-flex-wireless-earphones/1.webp",
    stock: 2,
    created_at: "2026-12-09T07:00:00+00:00",
    updated_at: "2026-12-09T07:00:00+00:00",
  },
  {
    id: 3,
    category_id: 2,
    category: mockCategories[1],
    name: "Pengisi Daya Nirkabel",
    description: "Alas pengisian daya nirkabel multi-perangkat.",
    price: 425000,
    image_url:
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpower-wireless-charger/1.webp",
    stock: 0,
    created_at: "2026-12-09T06:00:00+00:00",
    updated_at: "2026-12-09T06:00:00+00:00",
  },
];

export const mockOrder: Order = {
  id: 1,
  order_number: "ORD-20261209-AB12CD",
  customer_name: "Budi Santoso",
  customer_email: "budi@example.com",
  total: 2900000,
  status: "completed",
  items: [
    {
      id: 1,
      order_id: 1,
      product_id: 1,
      product_name: "Headphone Nirkabel Studio",
      unit_price: 1450000,
      quantity: 2,
      subtotal: 2900000,
    },
  ],
  created_at: "2026-12-09T09:00:00+00:00",
  updated_at: "2026-12-09T09:00:00+00:00",
};
