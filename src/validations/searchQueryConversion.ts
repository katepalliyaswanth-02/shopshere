import type {
  DatabaseSearchOptions,
  DatabaseSearchQuery,
} from "@/types/searchIntegration";

import {
  normalizeSearchKeyword,
} from "./searchQueryNormalization";

/**
 * Normalize optional category and brand filters.
 */
function normalizeOptionalFilter(
  value: string
): string | undefined {
  const normalized = value.trim();

  if (
    normalized === "" ||
    normalized.toLowerCase() === "all"
  ) {
    return undefined;
  }

  return normalized;
}

/**
 * Convert flat frontend search options into
 * a database-compatible query candidate.
 *
 * Runtime validation must be performed before
 * sending the query to the database.
 */
export function convertSearchOptionsToQuery(
  options: DatabaseSearchOptions
): DatabaseSearchQuery {
  const category = normalizeOptionalFilter(
    options.category
  );

  const brand = normalizeOptionalFilter(
    options.brand
  );

  return {
    q: normalizeSearchKeyword(options.query),

    ...(category !== undefined
      ? { category }
      : {}),

    ...(brand !== undefined
      ? { brand }
      : {}),

    ...(options.minPrice !== null
      ? { minPrice: options.minPrice }
      : {}),

    ...(options.maxPrice !== null
      ? { maxPrice: options.maxPrice }
      : {}),

    rating: options.minRating,

    inStock: options.inStockOnly,

    sort: options.sort,

    page: options.page,

    limit: options.limit,
  };
}