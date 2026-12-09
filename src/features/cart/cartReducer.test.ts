import { describe, expect, it } from "vitest";
import {
  calculateCartItemCount,
  calculateCartTotal,
  calculateItemSubtotal,
  cartReducer,
  parseStoredCart,
  type CartItem,
} from "@/features/cart/cartReducer";
import { mockProducts } from "@/test/fixtures";
import type { Product } from "@/types/api";

const firstProduct = mockProducts[0] as Product;
const lowStockProduct = mockProducts[1] as Product;
const zeroStockProduct = mockProducts[2] as Product;

describe("cart calculations and parser", () => {
  it("calculates item subtotal, cart total, and item count", () => {
    const items: CartItem[] = [
      {
        productId: 1,
        name: "Produk A",
        price: 100000,
        imageUrl: "https://example.com/a.webp",
        stock: 5,
        quantity: 2,
      },
      {
        productId: 2,
        name: "Produk B",
        price: 50000,
        imageUrl: "https://example.com/b.webp",
        stock: 3,
        quantity: 3,
      },
    ];

    expect(calculateItemSubtotal(items[0] as CartItem)).toBe(200000);
    expect(calculateCartTotal(items)).toBe(350000);
    expect(calculateCartItemCount(items)).toBe(5);
  });

  it("parses valid stored cart JSON and clamps invalid shapes", () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart("not-json")).toEqual([]);
    expect(parseStoredCart('{"not":"array"}')).toEqual([]);

    const valid = JSON.stringify([
      {
        productId: 1,
        name: "A",
        price: 1000,
        imageUrl: "https://example.com/a.webp",
        stock: 2,
        quantity: 5,
      },
      { invalid: true },
    ]);

    expect(parseStoredCart(valid)).toEqual([
      {
        productId: 1,
        name: "A",
        price: 1000,
        imageUrl: "https://example.com/a.webp",
        stock: 2,
        quantity: 2,
      },
    ]);
  });
});

describe("cartReducer", () => {
  it("adds items, increments existing item, and enforces stock limit", () => {
    let state = cartReducer({ items: [] }, { type: "ADD_ITEM", product: zeroStockProduct });
    expect(state.items).toHaveLength(0);

    state = cartReducer(state, { type: "ADD_ITEM", product: lowStockProduct, quantity: 1 });
    expect(state.items).toHaveLength(1);
    expect(state.items[0]?.quantity).toBe(1);

    state = cartReducer(state, { type: "ADD_ITEM", product: lowStockProduct, quantity: 5 });
    expect(state.items[0]?.quantity).toBe(2);

    state = cartReducer(state, { type: "ADD_ITEM", product: firstProduct, quantity: 2 });
    expect(state.items).toHaveLength(2);
    expect(state.items[1]?.quantity).toBe(2);
  });

  it("updates quantity, removes when zero, removes explicitly, syncs stock, hydrates, and clears", () => {
    let state = cartReducer(
      { items: [] },
      { type: "ADD_ITEM", product: firstProduct, quantity: 3 },
    );

    state = cartReducer(state, {
      type: "UPDATE_QUANTITY",
      productId: firstProduct.id,
      quantity: 99,
    });
    expect(state.items[0]?.quantity).toBe(10);

    state = cartReducer(state, {
      type: "SYNC_STOCK",
      stockByProductId: { [firstProduct.id]: 4 },
    });
    expect(state.items[0]?.stock).toBe(4);
    expect(state.items[0]?.quantity).toBe(4);

    state = cartReducer(state, {
      type: "UPDATE_QUANTITY",
      productId: firstProduct.id,
      quantity: 0,
    });
    expect(state.items).toHaveLength(0);

    state = cartReducer(state, { type: "ADD_ITEM", product: lowStockProduct, quantity: 2 });
    state = cartReducer(state, { type: "REMOVE_ITEM", productId: lowStockProduct.id });
    expect(state.items).toHaveLength(0);

    state = cartReducer(state, {
      type: "HYDRATE",
      items: [
        {
          productId: 1,
          name: "A",
          price: 1000,
          imageUrl: "https://example.com/a.webp",
          stock: 3,
          quantity: 1,
        },
      ],
    });
    expect(state.items).toHaveLength(1);

    state = cartReducer(state, {
      type: "SYNC_STOCK",
      stockByProductId: { 1: 0 },
    });
    expect(state.items).toHaveLength(0);

    state = cartReducer(state, { type: "ADD_ITEM", product: firstProduct, quantity: 1 });
    state = cartReducer(state, { type: "CLEAR_CART" });
    expect(state.items).toHaveLength(0);
  });
});
