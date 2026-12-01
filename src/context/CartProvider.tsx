"use client";

import {
  useReducer,
  useMemo,
  useCallback,
  useEffect,
  useSyncExternalStore,
} from "react";

import type { ReactNode } from "react";
import type { Product } from "@/data/products";
import { useLiveCatalog } from "@/hooks/useLiveCatalog";

import { CartContext } from "@/context/CartContext";
import { cartReducer } from "@/reducers/cartReducer";
import { CART_CONFIG } from "@/config/cart";

import {
  resolveCartProducts,
  calculateCartSummary,
  getCartItemQuantity,
  isProductInCart,
} from "@/lib/cartUtils";

import {
  loadCart,
  saveCart,
} from "@/lib/cartStorage";

import type {
  CartState,
  CartContextValue,
  ProductId,
} from "@/types/cart";

type CartProviderProps = {
  children: ReactNode;
};

// Detect browser hydration.
const subscribe = () => () => {};

const getClientSnapshot = () => true;

const getServerSnapshot = () => false;

// Internal cart state provider.
function CartStateProvider({
  children,
  isCartLoaded,
  catalog,
}: CartProviderProps & {
  isCartLoaded: boolean;
  catalog: readonly Product[];
}) {
  // Initialize cart from browser storage.
  const [state, dispatch] = useReducer(
    (state: CartState, action: Parameters<typeof cartReducer>[1]) => cartReducer(state, action, catalog),
    isCartLoaded,
    (ready): CartState => ({
      items: ready ? loadCart(catalog) : [],
    })
  );

  // Automatically save cart changes.
  useEffect(() => {
    if (!isCartLoaded) return;

    saveCart(state.items, catalog);
  }, [state.items, isCartLoaded, catalog]);

  // Retrieve complete product details.
  const cartProducts = useMemo(
    () => resolveCartProducts(state.items, catalog),
    [state.items, catalog]
  );

  // Calculate shopping cart totals.
  const summary = useMemo(
    () => calculateCartSummary(cartProducts),
    [cartProducts]
  );

  // Add product.
  const addToCart = useCallback(
    (
      productId: ProductId,
      quantity: number = CART_CONFIG.DEFAULT_QUANTITY
    ) => {
      if (!isCartLoaded) return;

      dispatch({
        type: "ADD_ITEM",
        payload: { productId, quantity },
      });
    },
    [isCartLoaded]
  );

  // Remove product.
  const removeFromCart = useCallback(
    (productId: ProductId) => {
      if (!isCartLoaded) return;

      dispatch({
        type: "REMOVE_ITEM",
        payload: { productId },
      });
    },
    [isCartLoaded]
  );

  // Update product quantity.
  const updateQuantity = useCallback(
    (productId: ProductId, quantity: number) => {
      if (!isCartLoaded) return;

      dispatch({
        type: "UPDATE_QUANTITY",
        payload: { productId, quantity },
      });
    },
    [isCartLoaded]
  );

  // Increase quantity.
  const increaseQuantity = useCallback(
    (productId: ProductId) => {
      if (!isCartLoaded) return;

      dispatch({
        type: "INCREASE_QUANTITY",
        payload: { productId },
      });
    },
    [isCartLoaded]
  );

  // Decrease quantity.
  const decreaseQuantity = useCallback(
    (productId: ProductId) => {
      if (!isCartLoaded) return;

      dispatch({
        type: "DECREASE_QUANTITY",
        payload: { productId },
      });
    },
    [isCartLoaded]
  );

  // Clear all cart products.
  const clearCart = useCallback(() => {
    if (!isCartLoaded) return;

    dispatch({
      type: "CLEAR_CART",
    });
  }, [isCartLoaded]);

  // Retrieve product quantity.
  const getItemQuantity = useCallback(
    (productId: ProductId): number => {
      return getCartItemQuantity(
        state.items,
        productId
      );
    },
    [state.items]
  );

  // Check whether a product exists in cart.
  const isInCart = useCallback(
    (productId: ProductId): boolean => {
      return isProductInCart(
        state.items,
        productId
      );
    },
    [state.items]
  );

  // Global context value.
  const contextValue = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      cartProducts,
      summary,
      isCartLoaded,
      isEmpty: state.items.length === 0,

      addToCart,
      removeFromCart,
      updateQuantity,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      getItemQuantity,
      isInCart,
    }),
    [
      state.items,
      cartProducts,
      summary,
      isCartLoaded,
      addToCart,
      removeFromCart,
      updateQuantity,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      getItemQuantity,
      isInCart,
    ]
  );

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

const EMPTY_CATALOG: readonly Product[] = [];

// Public global cart provider.
export function CartProvider({
  children,
}: CartProviderProps) {
  const hydrated = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const { catalog, failed } = useLiveCatalog();
  const isCartLoaded = hydrated && catalog !== null;
  return (
    <CartStateProvider
      key={isCartLoaded ? "loaded" : "loading"}
      isCartLoaded={isCartLoaded}
      catalog={catalog ?? EMPTY_CATALOG}
    >
      {failed && <div role="alert" className="bg-amber-100 p-3 text-center">Shopping catalog unavailable. Refresh to retry. Saved cart is unchanged.</div>}
      {children}
    </CartStateProvider>
  );
}

export default CartProvider;