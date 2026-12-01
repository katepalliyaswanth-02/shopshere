import Link from "next/link";

import {
  ShoppingCart,
  ArrowRight,
} from "lucide-react";

export default function CartEmptyState() {
  return (
    <section className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">

      {/* Empty Cart Icon */}
      <div className="flex h-28 w-28 items-center justify-center rounded-full bg-indigo-50">

        <ShoppingCart
          size={54}
          strokeWidth={1.5}
          className="text-indigo-500"
          aria-hidden="true"
        />

      </div>

      {/* Heading */}
      <h2 className="mt-7 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Your cart is empty
      </h2>

      {/* Description */}
      <p className="mt-3 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
        Looks like you haven&apos;t added any products
        to your shopping cart yet. Explore our
        collection and find something you love.
      </p>

      {/* Start Shopping */}
      <Link
        href="/#products"
        className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >

        Start Shopping

        <ArrowRight
          size={18}
          aria-hidden="true"
        />

      </Link>

    </section>
  );
}