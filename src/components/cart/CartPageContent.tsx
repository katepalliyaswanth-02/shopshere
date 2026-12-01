"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import CartItemCard from "@/components/cart/CartItemCard";
import CartSummary from "@/components/cart/CartSummary";
import CartEmptyState from "@/components/cart/CartEmptyState";

import { useCart } from "@/hooks/useCart";

export default function CartPageContent() {
  const {
    cartProducts,
    summary,
    isEmpty,
    isCartLoaded,
    clearCart,
  } = useCart();

  const [confirmClear, setConfirmClear] =
    useState(false);

  function handleClearCart() {
    if (!isCartLoaded || isEmpty) return;

    clearCart();

    setConfirmClear(false);
  }

  return (
    <main className="min-h-[70vh] bg-slate-50">

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

        {/* Back Navigation */}
        <Link
          href="/#products"
          className="mb-6 inline-flex items-center gap-2 rounded-md text-sm font-semibold text-slate-600 transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >

          <ArrowLeft
            size={18}
            aria-hidden="true"
          />

          Continue Shopping

        </Link>

        {/* Page Heading */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

          <div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Shopping Cart
            </h1>

            <p
              aria-live="polite"
              className="mt-2 text-sm text-slate-500 sm:text-base"
            >

              {!isCartLoaded
                ? "Loading your cart..."
                : `${summary.totalItems} ${
                    summary.totalItems === 1
                      ? "item"
                      : "items"
                  } in your cart`}

            </p>

          </div>

          {/* Clear Cart Button */}
          {isCartLoaded && !isEmpty && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              aria-expanded={confirmClear}
              aria-controls="clear-cart-confirmation"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-600"
            >

              <Trash2
                size={18}
                aria-hidden="true"
              />

              Clear Cart

            </button>
          )}

        </div>

        {/* Clear Cart Confirmation */}
        {confirmClear && isCartLoaded && !isEmpty && (
          <section
            id="clear-cart-confirmation"
            aria-label="Clear cart confirmation"
            className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:p-5"
          >

            <h2 className="font-bold text-rose-900">
              Clear your shopping cart?
            </h2>

            <p className="mt-2 text-sm text-rose-700">
              This will remove all products from
              your cart. You can add them again
              from the product collection.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">

              <button
                type="button"
                onClick={handleClearCart}
                className="min-h-11 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
              >
                Yes, Clear Cart
              </button>

              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                Cancel
              </button>

            </div>

          </section>
        )}

        {/* Loading State */}
        {!isCartLoaded ? (

          <div
            role="status"
            className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white"
          >

            <LoaderCircle
              size={38}
              className="animate-spin text-indigo-600 motion-reduce:animate-none"
              aria-hidden="true"
            />

            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading your shopping cart...
            </p>

          </div>

        ) : isEmpty ? (

          /* Empty Cart */
          <CartEmptyState />

        ) : (

          /* Shopping Cart Layout */
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px]">

            {/* Cart Product List */}
            <section
              aria-label="Shopping cart products"
              className="min-w-0 space-y-4"
            >

              {cartProducts.map((product) => (
                <CartItemCard
                  key={product.id}
                  product={product}
                />
              ))}

            </section>

            {/* Order Summary */}
            <div className="min-w-0">
              <CartSummary />
            </div>

          </div>

        )}

      </div>

    </main>
  );
}