import { searchCatalog, DEFAULT_CATALOG_QUERY } from "@/services/catalogService";
import Link from "next/link";

import {
  ArrowRight,
  Sparkles,
} from "lucide-react";

import ProductCard from "@/components/products/ProductCard";

import {
  getRelatedProducts,
} from "@/lib/recommendations";

type RelatedProductsProps = {
  productId: number;
  limit?: number;
};

export default async function RelatedProducts({
  productId,
  limit,
}: RelatedProductsProps) {
  const catalog = [];
  for (let page = 1; ; page++) {
    const result = await searchCatalog({...DEFAULT_CATALOG_QUERY, page, limit:100});
    catalog.push(...result.items);
    if (!result.pagination.hasNextPage) break;
  }
  const relatedProducts = getRelatedProducts(
    productId,
    { limit }, catalog
  );

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="related-products-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">

        <div className="min-w-0">

          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-indigo-600">

            <Sparkles
              size={18}
              aria-hidden="true"
            />

            Discover More

          </div>

          <h2
            id="related-products-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
          >
            You May Also Like
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Explore products with similar features,
            brands and prices.
          </p>

        </div>

        <Link
          href="/search"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
        >
          Browse All Products

          <ArrowRight
            size={17}
            aria-hidden="true"
          />

        </Link>

      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

        {relatedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}

      </div>

    </section>
  );
}
