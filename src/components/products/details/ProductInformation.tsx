import {
  CheckCircle2,
  PackageX,
  Truck,
  ShieldCheck,
} from "lucide-react";

import ProductRating from "@/components/products/ProductRating";
import ProductPrice from "@/components/products/ProductPrice";
import ProductDiscount from "@/components/products/ProductDiscount";

import AddToCartButton from "@/components/cart/AddToCartButton";

import ProductWishlistButton from "@/components/products/details/ProductWishlistButton";

import type {
  DetailedProduct,
} from "@/types/productDetails";

type ProductInformationProps = {
  product: DetailedProduct;
};

export default function ProductInformation({
  product,
}: ProductInformationProps) {
  return (
    <section className="min-w-0">

      {/* Product Brand */}
      <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">
        {product.brand}
      </p>

      {/* Product Name */}
      <h1 className="mt-3 break-words text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        {product.name}
      </h1>

      {/* Category */}
      <p className="mt-2 text-sm text-slate-500">
        {product.category}
      </p>

      {/* Product Rating */}
      <div className="mt-4">
        <ProductRating
          rating={product.rating}
          reviewCount={product.reviewCount}
        />
      </div>

      {/* Product Pricing */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <ProductPrice
          price={product.price}
          originalPrice={product.originalPrice}
          size="lg"
        />

        <div className="mt-3">
          <ProductDiscount
            price={product.price}
            originalPrice={product.originalPrice}
            variant="savings"
          />
        </div>
      </div>

      {/* Stock Availability */}
      <div
        className={`mt-5 flex items-center gap-2 text-sm font-semibold ${
          product.inStock
            ? "text-emerald-700"
            : "text-rose-600"
        }`}
      >
        {product.inStock ? (
          <CheckCircle2
            size={19}
            aria-hidden="true"
          />
        ) : (
          <PackageX
            size={19}
            aria-hidden="true"
          />
        )}

        {product.inStock
          ? "In stock"
          : "Out of stock"}
      </div>

      {/* Product Description */}
      <div className="mt-6">
        <h2 className="text-lg font-bold text-slate-900">
          About this product
        </h2>

        <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
          {product.description}
        </p>
      </div>

      {/* Product Highlights */}
      {product.highlights.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-bold text-slate-900">
            Product Highlights
          </h2>

          <ul className="mt-3 space-y-3">
            {product.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-3 text-sm text-slate-600"
              >
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />

                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Shopping Actions */}
      <div className="mt-7 space-y-3">
        <AddToCartButton product={product} />

        <ProductWishlistButton
          productId={product.id}
          productName={product.name}
        />
      </div>

      {/* Shopping Information */}
      <div className="mt-7 grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
          <Truck
            size={24}
            className="shrink-0 text-indigo-600"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-semibold text-slate-900">
              Free Delivery
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Demo delivery policy
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
          <ShieldCheck
            size={24}
            className="shrink-0 text-indigo-600"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-semibold text-slate-900">
              Shopping Protection
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Secure checkout planned
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}