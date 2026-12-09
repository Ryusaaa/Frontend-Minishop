"use client";

import Image from "next/image";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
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

interface FlyingParticle {
  id: number;
  imageUrl: string;
  name: string;
  startX: number;
  startY: number;
  deltaX: number;
  deltaY: number;
}

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  total: number;
  bumpKey: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (product: Product, quantity?: number, sourceElement?: HTMLElement | null) => void;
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
  const [bumpKey, setBumpKey] = useState<number>(0);
  const [particles, setParticles] = useState<FlyingParticle[]>([]);
  const nextParticleIdRef = useRef<number>(1);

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

  const spawnFlyParticle = useCallback((product: Product, sourceElement?: HTMLElement | null) => {
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !sourceElement) {
      return;
    }

    const target = document.querySelector<HTMLElement>('[data-cart-target="true"]');
    if (!target) {
      return;
    }

    const sourceRect = sourceElement.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (sourceRect.width <= 0 || targetRect.width <= 0) {
      return;
    }

    const startX = sourceRect.left + sourceRect.width / 2 - 20;
    const startY = sourceRect.top + sourceRect.height / 2 - 24;
    const endX = targetRect.left + targetRect.width / 2 - 20;
    const endY = targetRect.top + targetRect.height / 2 - 24;

    const particleId = nextParticleIdRef.current;
    nextParticleIdRef.current += 1;

    setParticles((prev) => [
      ...prev,
      {
        id: particleId,
        imageUrl: product.image_url,
        name: product.name,
        startX,
        startY,
        deltaX: endX - startX,
        deltaY: endY - startY,
      },
    ]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((item) => item.id !== particleId));
    }, 460);
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity = 1, sourceElement?: HTMLElement | null) => {
      if (product.stock <= 0) {
        return;
      }
      dispatch({ type: "ADD_ITEM", product, quantity });
      setBumpKey((prev) => prev + 1);
      spawnFlyParticle(product, sourceElement);
      setToastMessage(`${product.name} ditambahkan ke keranjang`);
    },
    [spawnFlyParticle],
  );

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
      bumpKey,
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
      bumpKey,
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
      {particles.map((particle) => {
        const style = {
          left: `${particle.startX}px`,
          top: `${particle.startY}px`,
          "--fly-x": `${particle.deltaX}px`,
          "--fly-y": `${particle.deltaY}px`,
        } as CSSProperties;

        return (
          <div
            key={particle.id}
            aria-hidden="true"
            style={style}
            className="animate-fly-to-cart pointer-events-none fixed z-50 h-12 w-10 overflow-hidden rounded-[6px] border border-accent bg-surface"
          >
            <Image
              src={particle.imageUrl}
              alt={particle.name}
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>
        );
      })}
      <CartDrawer />
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </CartContext.Provider>
  );
}
