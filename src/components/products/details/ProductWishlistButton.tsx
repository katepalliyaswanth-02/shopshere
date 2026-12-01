"use client";

import { Heart } from "lucide-react";

import { useWishlist } from "@/hooks/useWishlist";

import type { ProductId } from "@/types/cart";

type ProductWishlistButtonProps = {
  productId: ProductId;
  productName: string;
};

export default function ProductWishlistButton({
  productId,
  productName,
}: ProductWishlistButtonProps) {
  const {
    isWishlisted,
    isWishlistLoaded,
    toggleWishlist,
  } = useWishlist(productId);

  return (
    <button
      type="button"
      disabled={!isWishlistLoaded}
      onClick={() => toggleWishlist()}
      aria-pressed={isWishlisted}
      aria-label={
        isWishlisted
          ? `Remove ${productName} from wishlist`
          : `Add ${productName} to wishlist`
      }
      className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 ${
        isWishlisted
          ? "border-rose-200 bg-rose-50 text-rose-600"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <Heart
        size={20}
        fill={isWishlisted ? "currentColor" : "none"}
        aria-hidden="true"
      />

      {!isWishlistLoaded
        ? "Loading Wishlist..."
        : isWishlisted
          ? "Saved to Wishlist"
          : "Add to Wishlist"}
    </button>
  );
}