export interface Category {
  id: number;
  name: string;
  slug: string;
  products_count?: number;
}

export interface CategoryPayload {
  name: string;
  slug?: string;
}

export interface Product {
  id: number;
  category_id: number;
  category?: Category;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
  created_at: string;
  updated_at: string;
}

export type OrderStatus = "pending" | "completed" | "cancelled";

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface ProductPayload {
  category_id: number;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock: number;
}

export interface CheckoutItemPayload {
  product_id: number;
  quantity: number;
}

export interface CheckoutPayload {
  customer_name: string;
  customer_email: string;
  items: CheckoutItemPayload[];
}
