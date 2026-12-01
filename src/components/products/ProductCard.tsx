"use client";

import Image from "next/image";
import Link from "next/link";

import {
  Heart,
  CheckCircle2,
  PackageX,
} from "lucide-react";

import ProductRating from "@/components/products/ProductRating";
import ProductDiscount from "@/components/products/ProductDiscount";
import ProductPrice from "@/components/products/ProductPrice";

import AddToCartButton from "@/components/cart/AddToCartButton";

import { useWishlist } from "@/hooks/useWishlist";

import type { Product } from "@/data/products";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({
  product,
}: ProductCardProps) {
  const {
    isWishlisted,
    isWishlistLoaded,
    toggleWishlist,
  } = useWishlist(product.id);

  const productHref = `/products/${product.id}`;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">

      {/* Product Image Section */}
      <div className="relative aspect-square overflow-hidden bg-slate-50">

        <Link
          href={productHref}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
            className="object-contain p-5 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          />
        </Link>

        {/* Discount Badge */}
        <div className="pointer-events-none absolute left-3 top-3">
          <ProductDiscount
            price={product.price}
            originalPrice={product.originalPrice}
            variant="badge"
          />
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          disabled={!isWishlistLoaded}
          onClick={() => toggleWishlist()}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:opacity-50 ${
            isWishlisted
              ? "text-rose-600"
              : "text-slate-500 hover:text-rose-600"
          }`}
        >
          <Heart
            size={20}
            fill={isWishlisted ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>

      </div>

      {/* Product Content */}
      <div className="flex flex-1 flex-col p-5">

        <div className="flex flex-wrap items-center justify-between gap-2">

          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            {product.brand}
          </span>

          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
            {product.category}
          </span>

        </div>

        {/* Clickable Product Name */}
        <h2 className="mt-3 text-lg font-bold text-slate-900">
          <Link
            href={productHref}
            className="break-words transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            {product.name}
          </Link>
        </h2>

        {/* Rating */}
        <div className="mt-3">
          <ProductRating
            rating={product.rating}
            reviewCount={product.reviewCount}
          />
        </div>

        {/* Pricing */}
        <div className="mt-4">
          <ProductPrice
            price={product.price}
            originalPrice={product.originalPrice}
            size="md"
          />
        </div>

        <div className="mt-2">
          <ProductDiscount
            price={product.price}
            originalPrice={product.originalPrice}
            variant="savings"
          />
        </div>

        {/* Stock Status */}
        <div
          className={`mt-4 flex items-center gap-2 text-xs font-semibold ${
            product.inStock
              ? "text-emerald-700"
              : "text-rose-600"
          }`}
        >
          {product.inStock ? (
            <CheckCircle2
              size={16}
              aria-hidden="true"
            />
          ) : (
            <PackageX
              size={16}
              aria-hidden="true"
            />
          )}

          {product.inStock
            ? "In stock"
            : "Out of stock"}
        </div>

        {/* Shopping Cart */}
        <div className="mt-auto pt-5">
          <AddToCartButton product={product} />
        </div>

        {/* Product Details Navigation */}
        <Link
          href={productHref}
          className="mt-3 flex min-h-10 items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          View Details
        </Link>

      </div>

    </article>
  );
}