
import { SEARCH_RELEVANCE_CONFIG } from "../config/searchRelevanceConfig";

import { normalizeSearchKeyword } from "../validations/searchQueryNormalization";

// ==========================================
// 1. KEYWORD MATCH TYPE
// ==========================================

export type KeywordMatchType =
  | "none"
  | "exact"
  | "prefix"
  | "partial";

// ==========================================
// 2. INTERNAL NORMALIZED INPUT CONTRACT
// ==========================================

interface NormalizedMatchInput {
  readonly fieldValue: string;
  readonly query: string;
}

// ==========================================
// 3. PREPARE MATCHING INPUTS
// ==========================================

function prepareMatchInput(
  fieldValue: string,
  query: string,
): NormalizedMatchInput | null {
  const normalizedField =
    normalizeSearchKeyword(fieldValue);

  const normalizedQuery =
    normalizeSearchKeyword(query);

  if (
    normalizedField.length === 0 ||
    normalizedQuery.length === 0
  ) {
    return null;
  }

  return {
    fieldValue: normalizedField,
    query: normalizedQuery,
  };
}

// ==========================================
// 4. EXACT KEYWORD MATCHING
// ==========================================

export function isExactKeywordMatch(
  fieldValue: string,
  query: string,
): boolean {
  const input = prepareMatchInput(
    fieldValue,
    query,
  );

  if (input === null) {
    return false;
  }

  return input.fieldValue === input.query;
}

// ==========================================
// 5. PREFIX KEYWORD MATCHING
// ==========================================

export function isPrefixKeywordMatch(
  fieldValue: string,
  query: string,
): boolean {
  const input = prepareMatchInput(
    fieldValue,
    query,
  );

  if (input === null) {
    return false;
  }

  return input.fieldValue.startsWith(
    input.query,
  );
}

// ==========================================
// 6. PARTIAL KEYWORD MATCHING
// ==========================================

export function isPartialKeywordMatch(
  fieldValue: string,
  query: string,
): boolean {
  const input = prepareMatchInput(
    fieldValue,
    query,
  );

  if (input === null) {
    return false;
  }

  return input.fieldValue.includes(
    input.query,
  );
}

// ==========================================
// 7. STRONGEST KEYWORD MATCH CLASSIFICATION
// ==========================================

export function classifyKeywordMatch(
  fieldValue: string,
  query: string,
): KeywordMatchType {
  const input = prepareMatchInput(
    fieldValue,
    query,
  );

  if (input === null) {
    return "none";
  }

  if (input.fieldValue === input.query) {
    return "exact";
  }

  if (
    input.fieldValue.startsWith(input.query)
  ) {
    return "prefix";
  }

  if (
    input.fieldValue.includes(input.query)
  ) {
    return "partial";
  }

  return "none";
}

// ==========================================
// 8. GENERAL KEYWORD MATCH CHECK
// ==========================================

export function hasKeywordMatch(
  fieldValue: string,
  query: string,
): boolean {
  return classifyKeywordMatch(
    fieldValue,
    query,
  ) !== "none";
}

// ==========================================
// 9. PRODUCT NAME MATCH BONUS
// ==========================================

export function getNameMatchBonus(
  productName: string,
  query: string,
): number {
  const matchType = classifyKeywordMatch(
    productName,
    query,
  );

  const bonuses =
    SEARCH_RELEVANCE_CONFIG.MATCH_BONUSES;

  switch (matchType) {
    case "exact":
      return bonuses.EXACT_NAME;

    case "prefix":
      return bonuses.NAME_STARTS_WITH;

    case "partial":
      return bonuses.NAME_CONTAINS;

    case "none":
      return 0;
  }
}
