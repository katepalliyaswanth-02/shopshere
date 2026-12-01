import type {
  DatabaseSearchOptions,
  DatabaseSearchQuery,
} from "@/types/searchIntegration";

import type { CatalogQuery } from "@/types/catalog";

import {
  convertSearchOptionsToQuery,
} from "./searchQueryConversion";

import {
  parseProductQuery,
  type ValidationResult,
} from "./productValidation";

// ==========================================
// 1. GENERIC VALIDATOR CONTRACT
// ==========================================

export type SearchQueryValidator<TResult> = (
  query: DatabaseSearchQuery
) => TResult;

// ==========================================
// 2. EXISTING VALIDATION ADAPTER
// ==========================================

export function validateSearchOptions<TResult>(
  options: DatabaseSearchOptions,
  validator: SearchQueryValidator<TResult>
): TResult {
  const query = convertSearchOptionsToQuery(options);

  return validator(query);
}

// ==========================================
// 3. CREATE CATALOG SEARCH PARAMETERS
// ==========================================

export function createCatalogSearchParams(
  query: DatabaseSearchQuery
): URLSearchParams {
  const params = new URLSearchParams();

  params.set("q", query.q);

  if (query.category !== undefined) {
    params.set("category", query.category);
  }

  if (query.brand !== undefined) {
    params.set("brand", query.brand);
  }

  if (query.minPrice !== undefined) {
    params.set("minPrice", String(query.minPrice));
  }

  if (query.maxPrice !== undefined) {
    params.set("maxPrice", String(query.maxPrice));
  }

  params.set("rating", String(query.rating));

  params.set("inStock", String(query.inStock));

  params.set("sort", query.sort);

  params.set("page", String(query.page));

  params.set("limit", String(query.limit));

  return params;
}

// ==========================================
// 4. SHARED CATALOG QUERY VALIDATION
// ==========================================

export function validateCatalogSearchQuery(
  query: DatabaseSearchQuery
): ValidationResult<CatalogQuery> {
  const params = createCatalogSearchParams(query);

  return parseProductQuery(params);
}

// ==========================================
// 5. COMPLETE DATABASE SEARCH VALIDATION
// ==========================================

export function validateDatabaseSearchOptions(
  options: DatabaseSearchOptions
): ValidationResult<CatalogQuery> {
  return validateSearchOptions(
    options,
    validateCatalogSearchQuery
  );
}