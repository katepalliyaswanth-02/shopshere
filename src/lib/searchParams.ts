import {
  DEFAULT_SEARCH_OPTIONS,
  SEARCH_CONFIG,
  SEARCH_SORT_OPTIONS,
} from "@/config/search";

import {
  getSearchBrands,
  getSearchCategories,
  sanitizeSearchQuery,
} from "@/lib/productSearch";

import type {
  SearchOptions,
  SearchParamRecord,
  SearchSortOption,
} from "@/types/search";

// --------------------------------------------------
// 1. Read a single URL parameter
// --------------------------------------------------

function getSingleValue(
  value: string | string[] | undefined
): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

// --------------------------------------------------
// 2. Validate price
// --------------------------------------------------

function parsePrice(
  value: string
): number | null {
  const normalized = value.trim();

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const price = Number(normalized);

  if (
    !Number.isFinite(price) ||
    price < 0 ||
    price > SEARCH_CONFIG.MAX_PRICE
  ) {
    return null;
  }

  return price;
}

// --------------------------------------------------
// 3. Validate rating
// --------------------------------------------------

function parseRating(value: string): number {
  if (!/^\d+(\.\d+)?$/.test(value.trim())) {
    return 0;
  }

  const rating = Number(value);

  if (
    !Number.isFinite(rating) ||
    rating < SEARCH_CONFIG.MIN_RATING ||
    rating > SEARCH_CONFIG.MAX_RATING
  ) {
    return 0;
  }

  return rating;
}

// --------------------------------------------------
// 4. Validate sort option
// --------------------------------------------------

function parseSort(
  value: string
): SearchSortOption {
  const validOption = SEARCH_SORT_OPTIONS.find(
    (option) => option.value === value
  );

  return validOption?.value ?? "relevance";
}

// --------------------------------------------------
// 5. Validate category or brand
// --------------------------------------------------

function parseCatalogOption(
  value: string,
  allowedValues: readonly string[]
): string {
  return (
    allowedValues.find(
      (option) =>
        option.toLowerCase() ===
        value.trim().toLowerCase()
    ) ?? SEARCH_CONFIG.ALL
  );
}

// --------------------------------------------------
// 6. Convert URL parameters into search options
// --------------------------------------------------

export function parseSearchParams(
  params: SearchParamRecord,
  categories = getSearchCategories(),
  brands = getSearchBrands()
): SearchOptions {
  let minPrice = parsePrice(
    getSingleValue(params.minPrice)
  );

  let maxPrice = parsePrice(
    getSingleValue(params.maxPrice)
  );

  // Correct reversed price ranges.
  if (
    minPrice !== null &&
    maxPrice !== null &&
    minPrice > maxPrice
  ) {
    [minPrice, maxPrice] = [
      maxPrice,
      minPrice,
    ];
  }

  return {
    query: sanitizeSearchQuery(
      getSingleValue(params.q)
    ),

    category: parseCatalogOption(
      getSingleValue(params.category),
      categories
    ),

    brand: parseCatalogOption(
      getSingleValue(params.brand),
      brands
    ),

    minPrice,
    maxPrice,

    minRating: parseRating(
      getSingleValue(params.rating)
    ),

    inStockOnly:
      getSingleValue(params.inStock) === "true",

    sort: parseSort(
      getSingleValue(params.sort)
    ),
  };
}

// --------------------------------------------------
// 7. Generate a clean search URL
// --------------------------------------------------

export function buildSearchUrl(
  options: SearchOptions
): string {
  const params = new URLSearchParams();

  const query =
    sanitizeSearchQuery(options.query);

  if (query) {
    params.set("q", query);
  }

  if (options.category !== SEARCH_CONFIG.ALL) {
    params.set("category", options.category);
  }

  if (options.brand !== SEARCH_CONFIG.ALL) {
    params.set("brand", options.brand);
  }

  if (options.minPrice !== null) {
    params.set(
      "minPrice",
      String(options.minPrice)
    );
  }

  if (options.maxPrice !== null) {
    params.set(
      "maxPrice",
      String(options.maxPrice)
    );
  }

  if (options.minRating > 0) {
    params.set(
      "rating",
      String(options.minRating)
    );
  }

  if (options.inStockOnly) {
    params.set("inStock", "true");
  }

  if (options.sort !== "relevance") {
    params.set("sort", options.sort);
  }

  const queryString = params.toString();

  return queryString
    ? `/search?${queryString}`
    : "/search";
}

// --------------------------------------------------
// 8. Generate a keyword-only search URL
// --------------------------------------------------

export function buildKeywordSearchUrl(
  query: string
): string {
  return buildSearchUrl({
    ...DEFAULT_SEARCH_OPTIONS,
    query,
  });
}

// --------------------------------------------------
// 9. Count active filters
// --------------------------------------------------

export function countActiveFilters(
  options: SearchOptions
): number {
  return [
    options.category !== SEARCH_CONFIG.ALL,
    options.brand !== SEARCH_CONFIG.ALL,
    options.minPrice !== null,
    options.maxPrice !== null,
    options.minRating > 0,
    options.inStockOnly,
  ].filter(Boolean).length;
}