import type { PaginationMeta } from "@/types/api";

import type {
  SearchPaginationOptions,
} from "@/types/searchIntegration";

import {
  CATALOG_API_CONFIG,
  parseProductQuery,
  type ValidationResult,
} from "./productValidation";

// ==========================================
// 1. DATABASE PAGINATION CONTRACT
// ==========================================

export interface SearchPaginationWindow {
  readonly page: number;
  readonly limit: number;
  readonly skip: number;
  readonly take: number;
}

// ==========================================
// 2. VALIDATE PAGINATION OPTIONS
// ==========================================

export function validateSearchPagination(
  options: SearchPaginationOptions
): ValidationResult<SearchPaginationOptions> {
  const params = new URLSearchParams();

  params.set("page", String(options.page));
  params.set("limit", String(options.limit));

  const result = parseProductQuery(params);

  if (!result.success) {
    return result;
  }

  return {
    success: true,
    data: {
      page: result.data.page,
      limit: result.data.limit,
    },
  };
}

// ==========================================
// 3. DEFAULT PAGINATION
// ==========================================

export function getDefaultSearchPagination():
  SearchPaginationOptions {
  return {
    page: CATALOG_API_CONFIG.DEFAULT_PAGE,
    limit: CATALOG_API_CONFIG.DEFAULT_LIMIT,
  };
}

// ==========================================
// 4. CREATE SAFE DATABASE PAGINATION
// ==========================================

export function createSearchPaginationWindow(
  options: SearchPaginationOptions
): ValidationResult<SearchPaginationWindow> {
  const result = validateSearchPagination(options);

  if (!result.success) {
    return result;
  }

  const { page, limit } = result.data;

  const skip = (page - 1) * limit;

  if (!Number.isSafeInteger(skip) || skip < 0) {
    return {
      success: false,
      issues: [
        {
          field: "page",
          message: "Invalid database pagination offset.",
        },
      ],
    };
  }

  return {
    success: true,
    data: {
      page,
      limit,
      skip,
      take: limit,
    },
  };
}

// ==========================================
// 5. CREATE PAGINATION METADATA
// ==========================================

export function createSearchPaginationMeta(
  options: SearchPaginationOptions,
  totalResults: number
): ValidationResult<PaginationMeta> {
  const result = validateSearchPagination(options);

  if (!result.success) {
    return result;
  }

  if (
    !Number.isSafeInteger(totalResults) ||
    totalResults < 0
  ) {
    return {
      success: false,
      issues: [
        {
          field: "totalResults",
          message:
            "Total results must be a non-negative safe integer.",
        },
      ],
    };
  }

  const { page, limit } = result.data;

  const totalPages = Math.ceil(
    totalResults / limit
  );

  return {
    success: true,
    data: {
      page,
      limit,
      totalResults,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage:
        totalPages > 0 && page > 1,
    },
  };
}