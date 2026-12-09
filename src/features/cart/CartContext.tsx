"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { Toast } from "@/components/ui/Toast";
import { CartDrawer } from "@/features/cart/CartDrawer";
import {
  calculateCartItemCount,
  calculateCartTotal,
  cartReducer,
  parseStoredCart,
  type CartItem,
} from "@/features/cart/cartReducer";
import type { Product } from "@/types/api";

export const CART_STORAGE_KEY = "minishop_cart_v1";

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  total: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  syncStock: (stockByProductId: Record<number, number>) => void;
  clearCart: () => void;
  getItemQuantity: (productId: number) => number;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], hydrated: false });
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const stored = parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY));
    dispatch({ type: "HYDRATE", items: stored });
  }, []);

  useEffect(() => {
    if (!state.hydrated) {
      return;
    }
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items, state.hydrated]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 2500);
    return () => {
      clearTimeout(timer);
    };
  }, [toastMessage]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (product.stock <= 0) {
      return;
    }
    dispatch({ type: "ADD_ITEM", product, quantity });
    setToastMessage(`${product.name} ditambahkan ke keranjang`);
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", productId, quantity });
  }, []);

  const removeItem = useCallback((productId: number) => {
    dispatch({ type: "REMOVE_ITEM", productId });
  }, []);

  const syncStock = useCallback((stockByProductId: Record<number, number>) => {
    dispatch({ type: "SYNC_STOCK", stockByProductId });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const getItemQuantity = useCallback(
    (productId: number): number => {
      const found = state.items.find((item) => item.productId === productId);
      return found ? found.quantity : 0;
    },
    [state.items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      itemCount: calculateCartItemCount(state.items),
      total: calculateCartTotal(state.items),
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      updateQuantity,
      removeItem,
      syncStock,
      clearCart,
      getItemQuantity,
    }),
    [
      state.items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      updateQuantity,
      removeItem,
      syncStock,
      clearCart,
      getItemQuantity,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </CartContext.Provider>
  );
}
