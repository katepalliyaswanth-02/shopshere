// ==========================================
// ShopSphere - Cart Context Type Verification
// Compile-time tests only
// ==========================================

import type { Context } from "react";

import { CartContext } from "@/context/CartContext";
import { useCart } from "@/hooks/useCart";

import type {
  CartContextValue,
} from "@/types/cart";

// TEST 1: Context has the expected value type.
export const verifiedContext: Context<
  CartContextValue | undefined
> = CartContext;

// TEST 2: Custom hook has the expected return type.
export const verifiedHook: () => CartContextValue =
  useCart;

// TEST 3: Undefined is allowed as the Context default.
export const validDefaultValue:
  | CartContextValue
  | undefined = undefined;

// TEST 4: An invalid Context value is rejected.
// @ts-expect-error A number is not a cart context value
export const invalidContextValue: CartContextValue = 5;

// TEST 5: The custom hook returns a defined cart value.
export type HookReturnValue = ReturnType<typeof useCart>;

// @ts-expect-error The custom hook cannot return undefined
export const invalidHookResult: HookReturnValue =
  undefined;

// TEST 6: Context operations preserve their signatures.
export function verifyContextOperations(
  value: HookReturnValue
) {
  value.addToCart(1);

  value.addToCart(1, 2);

  value.removeFromCart(1);

  const quantity: number =
    value.getItemQuantity(1);

  const count: number =
    value.summary.totalItems;

  const exists: boolean =
    value.isInCart(1);

  return {
    quantity,
    count,
    exists,
  };
}

// TEST 7: Invalid operation arguments are rejected.
export function verifyInvalidArguments(
  value: HookReturnValue
) {
  // @ts-expect-error Product ID must be a number
  value.addToCart("1");

  // @ts-expect-error Quantity must be a number
  value.updateQuantity(1, "two");
}
