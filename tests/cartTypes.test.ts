// ==========================================
// ShopSphere - Cart Type Verification
// Compile-time tests only
// ==========================================

import type {
  ProductId,
  CartItem,
  CartState,
  CartProduct,
  CartSummary,
  CartStorageData,
  CartAction,
  CartOperations,
  CartContextValue,
} from "@/types/cart";

// TEST 1: Valid product identifier
export const validProductId: ProductId = 1;

// TEST 2: Invalid product identifier
// @ts-expect-error Product ID must be a number
export const invalidProductId: ProductId = "1";

// TEST 3: Valid cart item
export const validCartItem: CartItem = {
  productId: 1,
  quantity: 2,
};

// TEST 4: Invalid quantity type
export const invalidCartItem: CartItem = {
  productId: 1,
  // @ts-expect-error Quantity must be a number
  quantity: "two",
};

// TEST 5: Missing quantity
// @ts-expect-error Quantity is required
export const missingQuantity: CartItem = {
  productId: 1,
};

// TEST 6: Empty cart state
export const emptyCart: CartState = {
  items: [],
};

// TEST 7: Cart with multiple products
export const validCartState: CartState = {
  items: [
    { productId: 1, quantity: 2 },
    { productId: 6, quantity: 3 },
  ],
};

// TEST 8: Readonly cart item
export function verifyReadonlyItem(item: CartItem) {
  // @ts-expect-error Quantity is readonly
  item.quantity = 5;
}

// TEST 9: Readonly cart array
export function verifyReadonlyArray(state: CartState) {
  // @ts-expect-error Readonly arrays cannot be pushed into
  state.items.push(validCartItem);
}

// TEST 10: Valid resolved cart product
export const validCartProduct: CartProduct = {
  id: 1,
  name: "Wireless Bluetooth Headphones",
  brand: "SoundWave",
  category: "Electronics",
  price: 2499,
  originalPrice: 3999,
  rating: 4.5,
  reviewCount: 1248,
  image: "/products/headphones.jpg",
  inStock: true,
  quantity: 2,
  lineTotal: 4998,
  lineOriginalTotal: 7998,
  lineSavings: 3000,
};

// TEST 11: Valid cart summary
export const validSummary: CartSummary = {
  uniqueItemCount: 2,
  totalItems: 5,
  subtotal: 7095,
  originalTotal: 11895,
  totalSavings: 4800,
};

// TEST 12: Valid storage structure
export const validStorage: CartStorageData = {
  version: 1,
  items: [validCartItem],
};

// TEST 13: Unsupported storage version
export const invalidStorage: CartStorageData = {
  // @ts-expect-error Current storage version must be 1
  version: 2,
  items: [],
};

// TEST 14: Valid add item action
export const addAction: CartAction = {
  type: "ADD_ITEM",
  payload: {
    productId: 1,
    quantity: 2,
  },
};

// TEST 15: Valid clear cart action
export const clearAction: CartAction = {
  type: "CLEAR_CART",
};

// TEST 16: Invalid action name
export const invalidAction: CartAction = {
  // @ts-expect-error UNKNOWN_ACTION is not supported
  type: "UNKNOWN_ACTION",
};

// TEST 17: Missing action payload
// @ts-expect-error ADD_ITEM requires a payload
export const missingPayload: CartAction = {
  type: "ADD_ITEM",
};

// TEST 18: Action type narrowing
export function verifyActionNarrowing(
  action: CartAction
): number {
  if (action.type === "ADD_ITEM") {
    return action.payload.quantity;
  }

  return 0;
}

// TEST 19: Cart operation signatures
export function verifyCartOperations(
  operations: CartOperations
) {
  operations.addToCart(1);
  operations.addToCart(1, 3);
  operations.removeFromCart(1);
  operations.updateQuantity(1, 5);
  operations.increaseQuantity(1);
  operations.decreaseQuantity(1);
  operations.clearCart();

  const quantity: number =
    operations.getItemQuantity(1);

  const exists: boolean =
    operations.isInCart(1);

  return { quantity, exists };
}

// TEST 20: Cart context contract
export function verifyCartContext(
  context: CartContextValue
) {
  const count: number =
    context.summary.totalItems;

  const loaded: boolean =
    context.isCartLoaded;

  const empty: boolean =
    context.isEmpty;

  context.addToCart(1);

  return { count, loaded, empty };
}
