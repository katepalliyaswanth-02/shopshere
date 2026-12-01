// ==========================================
// ShopSphere - Shopping Cart Data Models
// ==========================================

import type { Product } from "@/data/products";
import type { CART_CONFIG } from "@/config/cart";

// ==========================================
// 1. Product Identifier
// ==========================================

export type ProductId = Product["id"];

// ==========================================
// 2. Cart Item
// ==========================================

export type CartItem = {
  readonly productId: ProductId;
  readonly quantity: number;
};

// ==========================================
// 3. Cart State
// ==========================================

export type CartState = {
  readonly items: readonly CartItem[];
};

// ==========================================
// 4. Resolved Cart Product
// ==========================================

export type CartProduct = Readonly<Product> & {
  readonly quantity: number;
  readonly lineTotal: number;
  readonly lineOriginalTotal: number;
  readonly lineSavings: number;
};

// ==========================================
// 5. Cart Summary
// ==========================================

export type CartSummary = {
  readonly uniqueItemCount: number;
  readonly totalItems: number;
  readonly subtotal: number;
  readonly originalTotal: number;
  readonly totalSavings: number;
};

// ==========================================
// 6. Cart Storage Data
// ==========================================

export type CartStorageData = {
  readonly version: typeof CART_CONFIG.STORAGE_VERSION;
  readonly items: readonly CartItem[];
};

// ==========================================
// 7. Cart Actions
// ==========================================

export type CartAction =
  | {
      type: "ADD_ITEM";
      payload: {
        productId: ProductId;
        quantity: number;
      };
    }
  | {
      type: "REMOVE_ITEM";
      payload: {
        productId: ProductId;
      };
    }
  | {
      type: "UPDATE_QUANTITY";
      payload: {
        productId: ProductId;
        quantity: number;
      };
    }
  | {
      type: "INCREASE_QUANTITY";
      payload: {
        productId: ProductId;
      };
    }
  | {
      type: "DECREASE_QUANTITY";
      payload: {
        productId: ProductId;
      };
    }
  | {
      type: "CLEAR_CART";
    }
  | {
      type: "HYDRATE_CART";
      payload: {
        items: readonly CartItem[];
      };
    };

// ==========================================
// 8. Cart Operations
// ==========================================

export type CartOperations = {
  addToCart: (
    productId: ProductId,
    quantity?: number
  ) => void;

  removeFromCart: (
    productId: ProductId
  ) => void;

  updateQuantity: (
    productId: ProductId,
    quantity: number
  ) => void;

  increaseQuantity: (
    productId: ProductId
  ) => void;

  decreaseQuantity: (
    productId: ProductId
  ) => void;

  clearCart: () => void;

  getItemQuantity: (
    productId: ProductId
  ) => number;

  isInCart: (
    productId: ProductId
  ) => boolean;
};

// ==========================================
// 9. Cart Context Value
// ==========================================

export type CartContextValue = CartOperations & {
  readonly items: readonly CartItem[];

  readonly cartProducts: readonly CartProduct[];

  readonly summary: CartSummary;

  readonly isCartLoaded: boolean;

  readonly isEmpty: boolean;
};
