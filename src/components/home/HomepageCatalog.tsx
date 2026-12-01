import "server-only";

import { connection } from "next/server";

import { getHomepageCatalog } from "@/services/catalogService";

import ProductCard from "@/components/products/ProductCard";

import HomepageCatalogEmpty from "./HomepageCatalogEmpty";
import HomepageCatalogError from "./HomepageCatalogError";

export default async function HomepageCatalog() {
  await connection();

  let catalog: Awaited<
    ReturnType<typeof getHomepageCatalog>
  >;

  try {
    catalog = await getHomepageCatalog();
  } catch (error) {
    console.error(
      "[ShopSphere Homepage] Failed to load catalog:",
      error,
    );

    return <HomepageCatalogError />;
  }

  const products = catalog.items;

  if (products.length === 0) {
    return <HomepageCatalogEmpty />;
  }

  return (
    <div
      data-catalog-source="database"
      data-product-count={products.length}
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
        />
      ))}
    </div>
  );
}
