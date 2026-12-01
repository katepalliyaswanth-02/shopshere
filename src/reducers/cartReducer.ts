import type { Product } from "@/data/products";
// ==========================================
// ShopSphere - Shopping Cart Reducer
// ==========================================

import { CART_CONFIG } from "@/config/cart";

import {
  clampQuantity,
  isProductAvailable,
  isValidQuantity,
  normalizeCartItems,
} from "@/lib/cartUtils";

import type {
  CartAction,
  CartState,
  ProductId,
} from "@/types/cart";

// Initial empty shopping cart.
export const initialCartState: CartState = {
  items: [],
};

// Internal helper for changing item quantities.
function setItemQuantity(
  state: CartState,
  productId: ProductId,
  quantity: number
): CartState {
  const existingItem = state.items.find(
    (item) => item.productId === productId
  );

  if (
    !existingItem ||
    existingItem.quantity === quantity
  ) {
    return state;
  }

  return {
    ...state,

    items: state.items.map((item) =>
      item.productId === productId
        ? {
            ...item,
            quantity,
          }
        : item
    ),
  };
}

// Main shopping cart reducer.
export function cartReducer(
  state: CartState,
  action: CartAction,
  catalog?: readonly Product[]
): CartState {
  switch (action.type) {

    // ======================================
    // ADD PRODUCT
    // ======================================

    case "ADD_ITEM": {
      const { productId, quantity } =
        action.payload;

      if (
        !isProductAvailable(productId, catalog) ||
        !isValidQuantity(quantity)
      ) {
        return state;
      }

      const existingItem = state.items.find(
        (item) => item.productId === productId
      );

      if (existingItem) {
        const nextQuantity = clampQuantity(
          existingItem.quantity + quantity
        );

        return setItemQuantity(
          state,
          productId,
          nextQuantity
        );
      }

      return {
        ...state,

        items: [
          ...state.items,
          {
            productId,
            quantity,
          },
        ],
      };
    }

    // ======================================
    // REMOVE PRODUCT
    // ======================================

    case "REMOVE_ITEM": {
      const { productId } = action.payload;

      const exists = state.items.some(
        (item) => item.productId === productId
      );

      if (!exists) {
        return state;
      }

      return {
        ...state,

        items: state.items.filter(
          (item) => item.productId !== productId
        ),
      };
    }

    // ======================================
    // UPDATE QUANTITY
    // ======================================

    case "UPDATE_QUANTITY": {
      const { productId, quantity } =
        action.payload;

      if (
        !isProductAvailable(productId, catalog) ||
        !isValidQuantity(quantity)
      ) {
        return state;
      }

      return setItemQuantity(
        state,
        productId,
        quantity
      );
    }

    // ======================================
    // INCREASE QUANTITY
    // ======================================

    case "INCREASE_QUANTITY": {
      const { productId } = action.payload;

      if (!isProductAvailable(productId, catalog)) {
        return state;
      }

      const existingItem = state.items.find(
        (item) => item.productId === productId
      );

      if (!existingItem) {
        return state;
      }

      const nextQuantity = clampQuantity(
        existingItem.quantity + 1
      );

      return setItemQuantity(
        state,
        productId,
        nextQuantity
      );
    }

    // ======================================
    // DECREASE QUANTITY
    // ======================================

    case "DECREASE_QUANTITY": {
      const { productId } = action.payload;

      const existingItem = state.items.find(
        (item) => item.productId === productId
      );

      if (!existingItem) {
        return state;
      }

      const nextQuantity = Math.max(
        CART_CONFIG.MIN_QUANTITY,
        existingItem.quantity - 1
      );

      return setItemQuantity(
        state,
        productId,
        nextQuantity
      );
    }

    // ======================================
    // CLEAR CART
    // ======================================

    case "CLEAR_CART": {
      if (state.items.length === 0) {
        return state;
      }

      return {
        ...state,
        items: [],
      };
    }

    // ======================================
    // HYDRATE CART
    // ======================================

    case "HYDRATE_CART": {
      return {
        ...state,

        items: normalizeCartItems(
          action.payload.items, catalog
        ),
      };
    }

    // ======================================
    // UNKNOWN ACTION
    // ======================================

    default: {
      return state;
    }
  }
}
