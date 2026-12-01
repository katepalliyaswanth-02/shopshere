import type { SearchOptions } from "@/types/search";

import type {
  CatalogQuery,
  CatalogProductPage,
  CatalogCategory,
  CatalogBrand,
} from "@/types/catalog";

import type {
  SearchPaginationOptions,
  DatabaseSearchOptions,
  DatabaseSearchQuery,
  DatabaseSearchFilters,
  DatabaseSearchResult,
  DatabaseSearchPageData,
} from "@/types/searchIntegration";

// Compile-time fixtures only.
declare const existingOptions: SearchOptions;
declare const existingQuery: CatalogQuery;
declare const existingResult: CatalogProductPage;
declare const category: CatalogCategory;
declare const brand: CatalogBrand;

// 1. Valid pagination
const pagination: SearchPaginationOptions = {
  page: 1,
  limit: 12,
};

// 2. Search options with pagination
const options: DatabaseSearchOptions = {
  ...existingOptions,
  ...pagination,
};

// 3. Existing search compatibility
const compatibleOptions: SearchOptions = options;

// 4. Catalog query compatibility
const query: DatabaseSearchQuery = existingQuery;

// 5. Reverse query compatibility
const compatibleQuery: CatalogQuery = query;

// 6. Valid database filters
const filters: DatabaseSearchFilters = {
  categories: [category],
  brands: [brand],
};

// 7. Empty filter options
const emptyFilters: DatabaseSearchFilters = {
  categories: [],
  brands: [],
};

// 8. Catalog result compatibility
const result: DatabaseSearchResult = existingResult;

// 9. Reverse result compatibility
const compatibleResult: CatalogProductPage = result;

// 10. Complete search page data
const pageData: DatabaseSearchPageData = {
  options,
  result,
  filters,
};

// 11. Invalid page type
// @ts-expect-error Page must be numeric
const invalidPage: SearchPaginationOptions = { page: "1", limit: 12 };

// 12. Invalid limit type
// @ts-expect-error Limit must be numeric
const invalidLimit: SearchPaginationOptions = { page: 1, limit: "12" };

// 13. Missing page
// @ts-expect-error Page is required
const missingPage: SearchPaginationOptions = { limit: 12 };

// 14. Missing limit
// @ts-expect-error Limit is required
const missingLimit: SearchPaginationOptions = { page: 1 };

// 15. Readonly page
// @ts-expect-error Page is readonly
pagination.page = 2;

// 16. Readonly limit
// @ts-expect-error Limit is readonly
pagination.limit = 24;

// 17. Missing pagination
// @ts-expect-error Pagination is required
const missingPagination: DatabaseSearchOptions = existingOptions;

// 18. Invalid sorting option
// @ts-expect-error Unsupported sorting option
const invalidSort: DatabaseSearchOptions = { ...options, sort: "random" };

// 19. Invalid category records
// @ts-expect-error Categories require CatalogCategory records
const invalidCategories: DatabaseSearchFilters = { categories: ["Electronics"], brands: [] };

// 20. Invalid brand records
// @ts-expect-error Brands require CatalogBrand records
const invalidBrands: DatabaseSearchFilters = { categories: [], brands: ["SoundWave"] };

// 21. Readonly category array
// @ts-expect-error Categories are readonly
filters.categories.push(category);

// 22. Readonly brand array
// @ts-expect-error Brands are readonly
filters.brands.push(brand);

// 23. Readonly filter property
// @ts-expect-error Cannot replace categories
filters.categories = [];

// 24. Missing filter data
// @ts-expect-error Filters are required
const missingFilters: DatabaseSearchPageData = { options, result };

// 25. Missing result
// @ts-expect-error Result is required
const missingResult: DatabaseSearchPageData = { options, filters };

// 26. Missing options
// @ts-expect-error Options are required
const missingOptions: DatabaseSearchPageData = { result, filters };

// 27. Readonly page data
// @ts-expect-error Cannot replace result
pageData.result = result;

// Reference fixtures.
void [
  compatibleOptions,
  compatibleQuery,
  compatibleResult,
  emptyFilters,
  invalidPage,
  invalidLimit,
  missingPage,
  missingLimit,
  missingPagination,
  invalidSort,
  invalidCategories,
  invalidBrands,
  missingFilters,
  missingResult,
  missingOptions,
];