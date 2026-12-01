import type { Metadata } from "next";

import Header from "@/components/layout/Header";
import CartPageContent from "@/components/cart/CartPageContent";

export const metadata: Metadata = {
  title: "Shopping Cart | ShopSphere",
  description:
    "Review your shopping cart, manage product quantities and view your order summary on ShopSphere.",
};

export default function CartPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">

      {/* Global Header */}
      <Header />

      {/* Shopping Cart Content */}
      <div className="flex-1">
        <CartPageContent /><div className="mx-auto flex max-w-7xl gap-4 p-6"><a href="/checkout" className="rounded bg-indigo-700 px-5 py-3 text-white">Proceed to checkout</a><a href="/orders" className="rounded border px-5 py-3">My orders</a></div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">

        <div className="mx-auto max-w-7xl px-4 py-6 text-center sm:px-6 lg:px-8">

          <p className="text-sm font-medium text-slate-600">
            ShopSphere
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Your everyday online shopping destination.
          </p>

        </div>

      </footer>

    </div>
  );
}