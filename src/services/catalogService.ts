import "server-only";

import {
  getProducts,
  getProductById,
} from "@/services/productService";

import { getCategories } from "@/services/categoryService";
import { getBrands } from "@/services/brandService";

import type { CatalogQuery } from "@/types/catalog";

export const DEFAULT_CATALOG_QUERY: CatalogQuery = {
  q: "",
  rating: 0,
  inStock: false,
  sort: "relevance",
  page: 1,
  limit: 12,
};

// Retrieve products for the homepage.
export async function getHomepageCatalog() {
  return getProducts(DEFAULT_CATALOG_QUERY);
}

// Retrieve a single product.
export async function getCatalogProduct(id: number) {
  if (
    !Number.isSafeInteger(id) ||
    id <= 0 ||
    id > 2147483647
  ) {
    return null;
  }

  return getProductById(id);
}

// Retrieve available categories and brands.
export async function getCatalogFilters() {
  const [categories, brands] = await Promise.all([
    getCategories(),
    getBrands(),
  ]);

  return {
    categories,
    brands,
  };
}

// Retrieve products using search and filter options.
export async function searchCatalog(
  query: CatalogQuery
) {
  return getProducts(query);
}