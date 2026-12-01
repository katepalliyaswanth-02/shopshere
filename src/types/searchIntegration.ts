import type { SearchOptions } from "@/types/search";

import type {
  CatalogQuery,
  CatalogProductPage,
  CatalogCategory,
  CatalogBrand,
} from "@/types/catalog";

/**
 * Pagination options for database-driven search.
 */
export interface SearchPaginationOptions {
  readonly page: CatalogQuery["page"];
  readonly limit: CatalogQuery["limit"];
}

/**
 * Existing frontend search options with pagination.
 */
export type DatabaseSearchOptions = Readonly<
  SearchOptions & SearchPaginationOptions
>;

/**
 * Validated database-compatible search query.
 */
export type DatabaseSearchQuery = CatalogQuery;

/**
 * Available database-driven filter options.
 */
export interface DatabaseSearchFilters {
  readonly categories: readonly CatalogCategory[];
  readonly brands: readonly CatalogBrand[];
}

/**
 * Paginated database search results.
 */
export type DatabaseSearchResult = CatalogProductPage;

/**
 * Complete data required by the database search page.
 */
export interface DatabaseSearchPageData {
  readonly options: DatabaseSearchOptions;
  readonly result: DatabaseSearchResult;
  readonly filters: DatabaseSearchFilters;
}