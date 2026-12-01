"use client";

import {
  ShoppingCart,
  CheckCircle2,
  PackageX,
  LoaderCircle,
} from "lucide-react";

import { useCart } from "@/hooks/useCart";
import { CART_CONFIG } from "@/config/cart";

import type { Product } from "@/data/products";

type AddToCartButtonProps = {
  product: Product;
};

export default function AddToCartButton({
  product,
}: AddToCartButtonProps) {
  const {
    addToCart,
    getItemQuantity,
    isCartLoaded,
  } = useCart();

  const quantity = getItemQuantity(product.id);

  const isMaximum =
    quantity >= CART_CONFIG.MAX_QUANTITY;

  const disabled =
    !isCartLoaded ||
    !product.inStock ||
    isMaximum;

  const buttonText = !product.inStock
    ? "Out of Stock"
    : !isCartLoaded
      ? "Loading Cart..."
      : isMaximum
        ? "Maximum Reached"
        : quantity > 0
          ? `Add Another (${quantity})`
          : "Add to Cart";

  const ButtonIcon = !product.inStock
    ? PackageX
    : !isCartLoaded
      ? LoaderCircle
      : quantity > 0
        ? CheckCircle2
        : ShoppingCart;

  function handleAddToCart() {
    if (disabled) return;

    addToCart(
      product.id,
      CART_CONFIG.DEFAULT_QUANTITY
    );
  }

  return (
    <div className="w-full">
      {/* Current cart quantity */}
      <div
        role="status"
        aria-live="polite"
        className="mb-2 min-h-5 text-xs font-semibold text-emerald-700"
      >
        {isCartLoaded && quantity > 0
          ? `In your cart: ${quantity} / ${CART_CONFIG.MAX_QUANTITY}`
          : ""}
      </div>

      {/* Add to Cart Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleAddToCart}
        aria-label={`${buttonText} - ${product.name}`}
        className={`
          flex min-h-11 w-full items-center
          justify-center gap-2 rounded-xl
          px-4 py-3 text-sm font-bold text-white
          transition-colors
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-indigo-600
          disabled:cursor-not-allowed
          disabled:bg-slate-400
          motion-reduce:transition-none
          ${
            quantity > 0
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-indigo-600 hover:bg-indigo-700"
          }
        `}
      >
        <ButtonIcon
          size={18}
          aria-hidden="true"
          className={
            !isCartLoaded && product.inStock
              ? "animate-spin motion-reduce:animate-none"
              : ""
          }
        />

        {buttonText}
      </button>
    </div>
  );
}