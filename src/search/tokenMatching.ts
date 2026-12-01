
import {
  SEARCH_RELEVANCE_FIELDS,
  type SearchRelevanceField,
} from "../config/searchRelevanceConfig";

import { normalizeSearchKeyword } from "../validations/searchQueryNormalization";

import { hasKeywordMatch } from "./keywordMatching";

// ==========================================
// 1. SEARCHABLE FIELD VALUE
// ==========================================

export type SearchableFieldValue =
  | string
  | readonly string[];

// ==========================================
// 2. SEARCHABLE PRODUCT FIELDS
// ==========================================

export type SearchableProductFields = Readonly<
  Partial<
    Record<
      SearchRelevanceField,
      SearchableFieldValue
    >
  >
>;

// ==========================================
// 3. INDIVIDUAL TOKEN MATCH RESULT
// ==========================================

export interface TokenMatchDetail {
  readonly token: string;

  readonly matched: boolean;

  readonly matchedFields:
    readonly SearchRelevanceField[];
}

// ==========================================
// 4. COMPLETE TOKEN MATCH RESULT
// ==========================================

export interface TokenMatchResult {
  readonly normalizedQuery: string;

  readonly tokens: readonly string[];

  readonly matchedTokens: readonly string[];

  readonly unmatchedTokens: readonly string[];

  readonly details: readonly TokenMatchDetail[];

  readonly eligible: boolean;
}

// ==========================================
// 5. EXTRACT UNIQUE SEARCH TOKENS
// ==========================================

export function tokenizeSearchQuery(
  query: string,
): string[] {
  const normalizedQuery =
    normalizeSearchKeyword(query);

  if (normalizedQuery.length === 0) {
    return [];
  }

  const tokens = normalizedQuery.split(" ");

  return [...new Set(tokens)];
}

// ==========================================
// 6. CHECK ONE SEARCHABLE FIELD
// ==========================================

function matchesFieldValue(
  value: SearchableFieldValue | undefined,
  token: string,
): boolean {
  if (value === undefined) {
    return false;
  }

  if (typeof value === "string") {
    return hasKeywordMatch(value, token);
  }

  return value.some((item) =>
    hasKeywordMatch(item, token),
  );
}

// ==========================================
// 7. FIND MATCHING PRODUCT FIELDS
// ==========================================

export function getTokenMatchingFields(
  fields: SearchableProductFields,
  token: string,
): SearchRelevanceField[] {
  const normalizedToken =
    normalizeSearchKeyword(token);

  if (normalizedToken.length === 0) {
    return [];
  }

  return SEARCH_RELEVANCE_FIELDS.filter(
    (field) =>
      matchesFieldValue(
        fields[field],
        normalizedToken,
      ),
  );
}

// ==========================================
// 8. CHECK INDIVIDUAL TOKEN MATCH
// ==========================================

export function matchesSearchToken(
  fields: SearchableProductFields,
  token: string,
): boolean {
  return getTokenMatchingFields(
    fields,
    token,
  ).length > 0;
}

// ==========================================
// 9. ANALYZE COMPLETE SEARCH QUERY
// ==========================================

export function analyzeSearchTokenMatches(
  fields: SearchableProductFields,
  query: string,
): TokenMatchResult {
  const normalizedQuery =
    normalizeSearchKeyword(query);

  const tokens =
    tokenizeSearchQuery(normalizedQuery);

  const details: TokenMatchDetail[] =
    tokens.map((token) => {
      const matchedFields =
        getTokenMatchingFields(
          fields,
          token,
        );

      return {
        token,
        matched: matchedFields.length > 0,
        matchedFields,
      };
    });

  const matchedTokens = details
    .filter((detail) => detail.matched)
    .map((detail) => detail.token);

  const unmatchedTokens = details
    .filter((detail) => !detail.matched)
    .map((detail) => detail.token);

  return {
    normalizedQuery,
    tokens,
    matchedTokens,
    unmatchedTokens,
    details,

    eligible: unmatchedTokens.length === 0,
  };
}

// ==========================================
// 10. CHECK ALL-TOKEN ELIGIBILITY
// ==========================================

export function matchesAllSearchTokens(
  fields: SearchableProductFields,
  query: string,
): boolean {
  const tokens = tokenizeSearchQuery(query);

  return tokens.every((token) =>
    matchesSearchToken(fields, token),
  );
}
