"use client";

// ==========================================
// ShopSphere - Shopping Cart Context
// ==========================================

import { createContext } from "react";
import type { CartContextValue } from "@/types/cart";

// Create a typed shopping cart context.
//
// Undefined means that no CartContext Provider
// is available above the consuming component.

export const CartContext = createContext<
  CartContextValue | undefined
>(undefined);
