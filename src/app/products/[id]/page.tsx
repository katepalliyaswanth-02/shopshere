import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import Header from "@/components/layout/Header";

import ProductBreadcrumb from "@/components/products/details/ProductBreadcrumb";
import ProductImageGallery from "@/components/products/details/ProductImageGallery";
import ProductInformation from "@/components/products/details/ProductInformation";
import ProductSpecifications from "@/components/products/details/ProductSpecifications";
import RelatedProducts from "@/components/products/RelatedProducts";

import { getDatabaseProductDetails } from "@/services/productDetailsService";

import {
  buildProductMetadata,
  buildProductNotFoundMetadata,
} from "@/lib/productMetadata";

import ProductDetailsLoading from "./loading";

/**
 * Product details route properties.
 */
interface ProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

/**
 * Generate dynamic SEO metadata using database product information.
 */
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  await connection();

  const { id } = await params;

  const product = await getDatabaseProductDetails(id);

  if (!product) {
    return buildProductNotFoundMetadata();
  }

  return buildProductMetadata(product);
}

/**
 * Database-driven product details content.
 */
async function ProductDetailsContent({
  params,
}: ProductPageProps) {
  await connection();

  const { id } = await params;

  const product = await getDatabaseProductDetails(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Website header */}
      <Header />

      {/* Main product details */}
      <main
        data-product-source="database"
        data-product-id={product.id}
        data-product-price={product.price}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
      >
        {/* Product breadcrumb navigation */}
        <ProductBreadcrumb
          category={product.category}
          productName={product.name}
        />

        {/* Product image and information */}
        <section
          aria-label="Product details"
          className="mt-6 grid grid-cols-1 gap-8 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-2 lg:p-8"
        >
          {/* Product image gallery */}
          <ProductImageGallery
            key={product.id}
            images={product.images}
            productName={product.name}
          />

          {/* Product information, pricing and actions */}
          <ProductInformation product={product} />
        </section>

        {/* Product specifications */}
        <section
          aria-label="Product specifications"
          className="mt-8"
        >
          <ProductSpecifications
            specifications={product.specifications}
          />
        </section>

        {/* Related product recommendations */}
        <RelatedProducts
          productId={product.id}
          limit={4}
        />
      </main>

      {/* Website footer */}
      <footer className="mt-12 border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center sm:px-6 lg:px-8">
          <p className="text-sm text-gray-500">
            &copy; ShopSphere. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

/**
 * Product details page with Suspense loading support.
 */
export default function ProductDetailsPage({
  params,
}: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailsLoading />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}