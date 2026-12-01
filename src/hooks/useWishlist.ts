"use client";

import { useSyncExternalStore } from "react";

import {
  isProductWishlisted,
  subscribeToWishlist,
  toggleWishlist,
} from "@/lib/wishlist";

// Server-side fallback values
const getServerSnapshot = () => false;

const subscribeToNothing = () => () => {};

const getClientSnapshot = () => true;

// Custom wishlist hook
export function useWishlist(productId: number) {
  const isWishlisted = useSyncExternalStore(
    subscribeToWishlist,
    () => isProductWishlisted(productId),
    getServerSnapshot
  );

  const isWishlistLoaded = useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot
  );

  const toggle = () => {
    toggleWishlist(productId);
  };

  return {
    isWishlisted,
    isWishlistLoaded,
    toggleWishlist: toggle,
  };
}
