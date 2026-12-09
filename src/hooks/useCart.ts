"use client";

import { useContext } from "react";
import { CartContext, type CartContextValue } from "@/features/cart/CartContext";

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}

export function useOptionalCart(): CartContextValue | null {
  return useContext(CartContext);
}
