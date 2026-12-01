"use client";

// ==========================================
// ShopSphere - Custom Shopping Cart Hook
// ==========================================

import { useContext } from "react";
import { CartContext } from "@/context/CartContext";
import type { CartContextValue } from "@/types/cart";

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (context === undefined) {
    throw new Error(
      "useCart must be used within a CartProvider."
    );
  }

  return context;
}
