"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { useCart } from "@/hooks/useCart";

export default function CartBadge() {
  // Retrieve global shopping cart information.
  const { summary, isCartLoaded } = useCart();

  // Calculate the total number of items.
  const count = isCartLoaded
    ? summary.totalItems
    : 0;

  // Prevent very large numbers from breaking the UI.
  const displayCount = count > 99
    ? "99+"
    : count;

  return (
    <Link
      href="/cart"
      aria-label={
        isCartLoaded
          ? `Shopping cart, ${count} ${count === 1 ? "item" : "items"}`
          : "Shopping cart, loading"
      }
      className="
        relative inline-flex min-h-11
        items-center gap-2 rounded-lg
        px-2 py-2 text-slate-700
        transition-colors
        hover:bg-indigo-50
        hover:text-indigo-600
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-indigo-600
        motion-reduce:transition-none
      "
    >
      {/* Shopping Cart Icon */}
      <span className="relative">
        <ShoppingCart
          size={25}
          aria-hidden="true"
        />

        {/* Dynamic Cart Count */}
        {isCartLoaded && count > 0 && (
          <span
            aria-hidden="true"
            className="
              absolute -right-2 -top-2
              flex h-5 min-w-5
              items-center justify-center
              rounded-full bg-indigo-600
              px-1 text-[10px]
              font-bold text-white
              ring-2 ring-white
            "
          >
            {displayCount}
          </span>
        )}
      </span>

      {/* Cart Text */}
      <span className="hidden text-sm font-semibold sm:inline">
        Cart
      </span>

      {/* Screen Reader Announcement */}
      <span
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {isCartLoaded
          ? `${count} ${count === 1 ? "item" : "items"} in shopping cart`
          : "Loading shopping cart"}
      </span>
    </Link>
  );
}