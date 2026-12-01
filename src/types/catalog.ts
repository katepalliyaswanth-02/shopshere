import type { Product } from "@/data/products";
import type { DetailedProduct } from "@/types/productDetails";
import type { SearchSortOption } from "@/types/search";
import type { PaginatedData } from "@/types/api";

// ==========================================
// 1. CATALOG QUERY PARAMETERS
// ==========================================

export type CatalogQuery = {
  readonly q: string;
  readonly category?: string;
  readonly brand?: string;
  readonly minPrice?: number;
  readonly maxPrice?: number;
  readonly rating: number;
  readonly inStock: boolean;
  readonly sort: SearchSortOption;
  readonly page: number;
  readonly limit: number;
};

// ==========================================
// 2. PUBLIC CATALOG PRODUCT
// ==========================================

export type CatalogProduct = Readonly<Product> & {
  readonly slug: string;
  readonly sku: string;
};

// ==========================================
// 3. DETAILED CATALOG PRODUCT
// ==========================================

export type CatalogDetailedProduct =
  DetailedProduct & {
    readonly slug: string;
    readonly sku: string;
  };

// ==========================================
// 4. PUBLIC CATEGORY
// ==========================================

export type CatalogCategory = {
  readonly id: number;
  readonly name: string;
  readonly slug: string;
  readonly productCount: number;
};

// ==========================================
// 5. PUBLIC BRAND
// ==========================================

export type CatalogBrand = {
  readonly id: number;
  readonly name: string;
  readonly slug: string;
  readonly productCount: number;
};

// ==========================================
// 6. PAGINATED PRODUCT RESPONSE
// ==========================================

export type CatalogProductPage =
  PaginatedData<CatalogProduct> & {
    readonly query: string;
  };
