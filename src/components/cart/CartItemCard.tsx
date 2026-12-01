"use client";

import Image from "next/image";

import {
  Trash2,
  CheckCircle2,
} from "lucide-react";

import CartQuantityControl from "@/components/cart/CartQuantityControl";

import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/formatCurrency";

import type { CartProduct } from "@/types/cart";

type CartItemCardProps = {
  product: CartProduct;
};

export default function CartItemCard({
  product,
}: CartItemCardProps) {
  const {
    removeFromCart,
    isCartLoaded,
  } = useCart();

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

      <div className="flex min-w-0 flex-col gap-5 sm:flex-row">

        {/* Product Image */}
        <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-slate-50 sm:h-32 sm:w-32">

          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 639px) 100vw, 128px"
            className="object-contain p-3"
          />

        </div>

        {/* Product Details */}
        <div className="min-w-0 flex-1">

          {/* Brand */}
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            {product.brand}
          </p>

          {/* Product Name */}
          <h2 className="mt-1 break-words text-lg font-bold text-slate-900">
            {product.name}
          </h2>

          {/* Category */}
          <p className="mt-1 text-sm text-slate-500">
            {product.category}
          </p>

          {/* Stock Status */}
          <div className="mt-3 flex items-center gap-1.5 text-sm font-medium text-emerald-700">

            <CheckCircle2
              size={16}
              aria-hidden="true"
            />

            <span>In stock</span>

          </div>

          {/* Unit Price */}
          <div className="mt-3 flex flex-wrap items-center gap-2">

            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(product.price)}
            </span>

            {product.originalPrice > product.price && (
              <span className="text-sm text-slate-500 line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}

            <span className="text-xs text-slate-500">
              per item
            </span>

          </div>

          {/* Quantity and Remove Controls */}
          <div className="mt-5 flex flex-wrap items-center gap-3">

            <CartQuantityControl
              productId={product.id}
              productName={product.name}
              quantity={product.quantity}
            />

            <button
              type="button"
              disabled={!isCartLoaded}
              onClick={() => removeFromCart(product.id)}
              aria-label={`Remove ${product.name} from cart`}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <Trash2
                size={17}
                aria-hidden="true"
              />

              Remove

            </button>

          </div>

        </div>

      </div>

      {/* Product Total */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

        <div>
          <p className="text-xs font-medium text-slate-500">
            Product total
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {formatCurrency(product.price)}
            {" × "}
            {product.quantity}
          </p>
        </div>

        <div className="text-right">

          <p className="text-xl font-extrabold text-slate-900">
            {formatCurrency(product.lineTotal)}
          </p>

          {product.lineSavings > 0 && (
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              You save {formatCurrency(product.lineSavings)}
            </p>
          )}

        </div>

      </div>

    </article>
  );
}