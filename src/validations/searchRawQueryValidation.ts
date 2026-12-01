import type { CatalogQuery } from "@/types/catalog";

import {
  parseProductQuery,
  type ValidationResult,
} from "./productValidation";

import {
  normalizeSearchKeyword,
} from "./searchQueryNormalization";

// ==========================================
// 1. RAW SEARCH PARAMETER CONTRACT
// ==========================================

export type RawSearchParamRecord = Readonly<
  Record<
    string,
    string | readonly string[] | undefined
  >
>;

export type RawSearchParams =
  | URLSearchParams
  | RawSearchParamRecord;

// ==========================================
// 2. CONVERT RAW SEARCH PARAMETERS
// ==========================================

export function createRawSearchParams(
  input: RawSearchParams
): URLSearchParams {
  if (input instanceof URLSearchParams) {
    return new URLSearchParams(input);
  }

  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) {
      continue;
    }

    if (typeof value === "string") {
      params.append(key, value);
      continue;
    }

    for (const item of value) {
      params.append(key, item);
    }
  }

  return params;
}

// ==========================================
// 3. VALIDATE RAW SEARCH PARAMETERS
// ==========================================

export function validateRawSearchQuery(
  input: RawSearchParams
): ValidationResult<CatalogQuery> {
  const params = createRawSearchParams(input);

  const result = parseProductQuery(params);

  if (!result.success) {
    return result;
  }

  return {
    success: true,
    data: {
      ...result.data,
      q: normalizeSearchKeyword(result.data.q),
    },
  };
}