import type { Product } from "@/data/products";
import { CART_CONFIG } from "@/config/cart";
import { normalizeCartItems } from "@/lib/cartUtils";

import type {
  CartItem,
  CartStorageData,
} from "@/types/cart";

// Parse and validate saved cart data.
export function parseCartStorage(
  raw: string | null,
  catalog?: readonly Product[]
): readonly CartItem[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return [];
    }

    const data = parsed as Record<string, unknown>;

    if (
      data.version !== CART_CONFIG.STORAGE_VERSION ||
      !Array.isArray(data.items)
    ) {
      return [];
    }

    return normalizeCartItems(data.items, catalog);
  } catch {
    return [];
  }
}

// Convert cart items into JSON.
export function serializeCartStorage(
  items: readonly CartItem[],
  catalog?: readonly Product[]
): string {
  const data: CartStorageData = {
    version: CART_CONFIG.STORAGE_VERSION,
    items: normalizeCartItems(items, catalog),
  };

  return JSON.stringify(data);
}

// Load saved cart from browser storage.
export function loadCart(catalog?: readonly Product[]): readonly CartItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(
      CART_CONFIG.STORAGE_KEY
    );

    return parseCartStorage(raw, catalog);
  } catch {
    return [];
  }
}

// Save cart into browser storage.
export function saveCart(
  items: readonly CartItem[],
  catalog?: readonly Product[]
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(
      CART_CONFIG.STORAGE_KEY,
      serializeCartStorage(items, catalog)
    );

    return true;
  } catch {
    return false;
  }
}