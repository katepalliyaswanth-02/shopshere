import Link from "next/link";

import {
  ShoppingBag,
  UserRound,
} from "lucide-react";

import CartBadge from "@/components/cart/CartBadge";

import SearchBar from "@/components/search/SearchBar";

type HeaderProps = {
  initialSearchQuery?: string;
};

export default function Header({
  initialSearchQuery = "",
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="flex flex-wrap items-center gap-3 py-3 md:flex-nowrap md:gap-6">

          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2"
            aria-label="ShopSphere homepage"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <ShoppingBag
                size={23}
                aria-hidden="true"
              />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Shop<span className="text-indigo-600">Sphere</span>
            </span>
          </Link>

          {/* Search Bar */}
          <div className="order-3 w-full min-w-0 md:order-none md:flex-1">
            <SearchBar
              key={initialSearchQuery}
              initialQuery={initialSearchQuery}
            />
          </div>

          {/* Account and Cart */}
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">

            <Link href="/account" aria-label="My account" className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              <UserRound
                size={23}
                aria-hidden="true"
              />

              <span className="hidden lg:inline">
                Account
              </span>
            </Link>

            <Link href="/wishlist" className="text-sm font-semibold text-indigo-700">Wishlist</Link>
            <CartBadge />

          </div>

        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 py-3 text-sm font-semibold text-slate-600"
        >
          <Link
            href="/"
            className="hover:text-indigo-600"
          >
            Home
          </Link>

          <Link
            href="/#categories"
            className="hover:text-indigo-600"
          >
            Categories
          </Link>

          <Link
            href="/#products"
            className="hover:text-indigo-600"
          >
            Products
          </Link>

          <Link
            href="/search"
            className="hover:text-indigo-600"
          >
            Browse All
          </Link>

          <Link
            href="/cart"
            className="hover:text-indigo-600"
          >
            Shopping Cart
          </Link>

        </nav>

      </div>

    </header>
  );
}