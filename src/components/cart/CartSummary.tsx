"use client";

import Link from "next/link";

import {
  ShieldCheck,
  Truck,
  ArrowLeft,
} from "lucide-react";

import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/formatCurrency";

export default function CartSummary() {
  const {
    summary,
    isCartLoaded,
    isEmpty,
  } = useCart();

  // Demo delivery policy.
  const deliveryCharge = 0;

  const totalAmount =
    summary.subtotal + deliveryCharge;

  return (
    <aside
      aria-label="Order summary"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >

      {/* Summary Heading */}
      <h2 className="text-xl font-extrabold text-slate-900">
        Order Summary
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Review your order details
      </p>

      {/* Product Information */}
      <div className="mt-6 space-y-4 border-b border-slate-200 pb-5">

        <div className="flex justify-between gap-3 text-sm">
          <span className="text-slate-600">
            Unique products
          </span>

          <span className="font-semibold text-slate-900">
            {summary.uniqueItemCount}
          </span>
        </div>

        <div className="flex justify-between gap-3 text-sm">
          <span className="text-slate-600">
            Total items
          </span>

          <span className="font-semibold text-slate-900">
            {summary.totalItems}
          </span>
        </div>

      </div>

      {/* Price Details */}
      <div className="space-y-4 py-5">

        <div className="flex justify-between gap-3 text-sm">

          <span className="text-slate-600">
            Original price
          </span>

          <span className="font-semibold text-slate-900">
            {formatCurrency(summary.originalTotal)}
          </span>

        </div>

        <div className="flex justify-between gap-3 text-sm">

          <span className="text-slate-600">
            Discount
          </span>

          <span className="font-semibold text-emerald-700">
            {summary.totalSavings > 0 ? "-" : ""}
            {formatCurrency(summary.totalSavings)}
          </span>

        </div>

        <div className="flex justify-between gap-3 text-sm">

          <span className="text-slate-600">
            Subtotal
          </span>

          <span className="font-semibold text-slate-900">
            {formatCurrency(summary.subtotal)}
          </span>

        </div>

        <div className="flex justify-between gap-3 text-sm">

          <span className="text-slate-600">
            Delivery charges
          </span>

          <span className="font-bold text-emerald-700">
            {deliveryCharge === 0
              ? "FREE"
              : formatCurrency(deliveryCharge)}
          </span>

        </div>

      </div>

      {/* Final Total */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5"
      >

        <span className="font-bold text-slate-900">
          Total Amount
        </span>

        <span className="text-2xl font-extrabold text-slate-900">
          {formatCurrency(totalAmount)}
        </span>

      </div>

      {/* Savings Message */}
      {summary.totalSavings > 0 && (
        <div className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">

          You will save{" "}
          {formatCurrency(summary.totalSavings)}
          {" "}on this order.

        </div>
      )}

      {/* Future Checkout */}
      <button
        type="button"
        disabled
        className="mt-6 min-h-12 w-full cursor-not-allowed rounded-xl bg-slate-300 px-4 py-3 text-sm font-bold text-slate-600"
      >
        {!isCartLoaded
          ? "Loading Cart..."
          : isEmpty
            ? "Cart is Empty"
            : "Checkout — Coming Soon"}
      </button>

      {/* Continue Shopping */}
      <Link
        href="/#products"
        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600"
      >

        <ArrowLeft
          size={17}
          aria-hidden="true"
        />

        Continue Shopping

      </Link>

      {/* Additional Information */}
      <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">

        <div className="flex items-center gap-3 text-xs text-slate-500">

          <Truck
            size={19}
            className="shrink-0 text-emerald-600"
            aria-hidden="true"
          />

          <span>Free delivery — demo policy</span>

        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">

          <ShieldCheck
            size={19}
            className="shrink-0 text-indigo-600"
            aria-hidden="true"
          />

          <span>Secure checkout planned</span>

        </div>

      </div>

    </aside>
  );
}
