"use client";

import { Minus, Plus } from "lucide-react";

import { useCart } from "@/hooks/useCart";
import { CART_CONFIG } from "@/config/cart";

import type { ProductId } from "@/types/cart";

type CartQuantityControlProps = {
  productId: ProductId;
  productName: string;
  quantity: number;
};

export default function CartQuantityControl({
  productId,
  productName,
  quantity,
}: CartQuantityControlProps) {
  const {
    increaseQuantity,
    decreaseQuantity,
    isCartLoaded,
  } = useCart();

  const canDecrease =
    isCartLoaded &&
    quantity > CART_CONFIG.MIN_QUANTITY;

  const canIncrease =
    isCartLoaded &&
    quantity < CART_CONFIG.MAX_QUANTITY;

  const buttonClassName = `
    flex h-10 w-10 shrink-0
    items-center justify-center
    text-slate-700
    transition-colors
    hover:bg-indigo-50
    hover:text-indigo-600
    focus-visible:outline-2
    focus-visible:outline-indigo-600
    disabled:cursor-not-allowed
    disabled:bg-slate-50
    disabled:text-slate-300
    motion-reduce:transition-none
  `;

  return (
    <div
      role="group"
      aria-label={`Quantity for ${productName}`}
      className="inline-flex items-center rounded-lg border border-slate-300 bg-white"
    >
      {/* Decrease Quantity */}
      <button
        type="button"
        disabled={!canDecrease}
        onClick={() => decreaseQuantity(productId)}
        aria-label={`Decrease quantity of ${productName}`}
        className={`${buttonClassName} rounded-l-lg`}
      >
        <Minus size={17} aria-hidden="true" />
      </button>

      {/* Current Quantity */}
      <span
        aria-live="polite"
        aria-atomic="true"
        className="flex h-10 min-w-10 items-center justify-center border-x border-slate-200 px-2 text-sm font-bold tabular-nums text-slate-900"
      >
        {quantity}
      </span>

      {/* Increase Quantity */}
      <button
        type="button"
        disabled={!canIncrease}
        onClick={() => increaseQuantity(productId)}
        aria-label={`Increase quantity of ${productName}`}
        className={`${buttonClassName} rounded-r-lg`}
      >
        <Plus size={17} aria-hidden="true" />
      </button>
    </div>
  );
}