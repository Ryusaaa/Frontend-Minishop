import type { Product } from "@/types/api";

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  imageUrl: string;
  stock: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  hydrated?: boolean;
}

export type CartAction =
  | { type: "ADD_ITEM"; product: Product; quantity?: number }
  | { type: "UPDATE_QUANTITY"; productId: number; quantity: number }
  | { type: "REMOVE_ITEM"; productId: number }
  | { type: "SYNC_STOCK"; stockByProductId: Record<number, number> }
  | { type: "CLEAR_CART" }
  | { type: "HYDRATE"; items: CartItem[] };

export function calculateItemSubtotal(item: CartItem): number {
  return item.price * item.quantity;
}

export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + calculateItemSubtotal(item), 0);
}

export function calculateCartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

function isValidCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.productId === "number" &&
    typeof candidate.name === "string" &&
    typeof candidate.price === "number" &&
    typeof candidate.imageUrl === "string" &&
    typeof candidate.stock === "number" &&
    typeof candidate.quantity === "number" &&
    candidate.stock > 0 &&
    candidate.quantity > 0
  );
}

export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidCartItem).map((item) => ({
      ...item,
      quantity: Math.min(item.quantity, item.stock),
    }));
  } catch {
    return [];
  }
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return { items: action.items, hydrated: true };

    case "CLEAR_CART":
      return { ...state, items: [] };

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.productId),
      };

    case "UPDATE_QUANTITY": {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.productId !== action.productId),
        };
      }

      return {
        ...state,
        items: state.items.map((item) => {
          if (item.productId !== action.productId) {
            return item;
          }
          return {
            ...item,
            quantity: Math.min(action.quantity, item.stock),
          };
        }),
      };
    }

    case "ADD_ITEM": {
      const { product } = action;
      if (product.stock <= 0) {
        return state;
      }

      const incrementBy = Math.max(1, action.quantity ?? 1);
      const existing = state.items.find((item) => item.productId === product.id);

      if (existing) {
        return {
          ...state,
          items: state.items.map((item) => {
            if (item.productId !== product.id) {
              return item;
            }
            return {
              ...item,
              name: product.name,
              price: product.price,
              imageUrl: product.image_url,
              stock: product.stock,
              quantity: Math.min(item.quantity + incrementBy, product.stock),
            };
          }),
        };
      }

      return {
        ...state,
        items: [
          ...state.items,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            imageUrl: product.image_url,
            stock: product.stock,
            quantity: Math.min(incrementBy, product.stock),
          },
        ],
      };
    }

    case "SYNC_STOCK": {
      const nextItems: CartItem[] = [];
      for (const item of state.items) {
        const latestStock = action.stockByProductId[item.productId];
        if (latestStock === undefined) {
          nextItems.push(item);
          continue;
        }
        if (latestStock <= 0) {
          continue;
        }
        nextItems.push({
          ...item,
          stock: latestStock,
          quantity: Math.min(item.quantity, latestStock),
        });
      }
      return { ...state, items: nextItems };
    }
  }
}
