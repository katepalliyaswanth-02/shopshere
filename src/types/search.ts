import type { Product } from "@/data/products";

export type SearchSortOption =
  | "relevance"
  | "price-low"
  | "price-high"
  | "rating-high"
  | "rating-low"
  | "name-asc"
  | "name-desc";

export type SearchFilters = {
  readonly category: string;
  readonly brand: string;
  readonly minPrice: number | null;
  readonly maxPrice: number | null;
  readonly minRating: number;
  readonly inStockOnly: boolean;
};

export type SearchOptions = SearchFilters & {
  readonly query: string;
  readonly sort: SearchSortOption;
};

export type SearchResult = {
  readonly products: readonly Product[];
  readonly totalResults: number;
  readonly query: string;
};

export type SearchParamRecord = Record<
  string,
  string | string[] | undefined
>;