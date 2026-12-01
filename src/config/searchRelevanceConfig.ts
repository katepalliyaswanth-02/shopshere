
/**
 * ShopSphere search relevance configuration.
 *
 * Centralized scoring rules for the future
 * database-backed product search engine.
 */

// ==========================================
// 1. SEARCHABLE PRODUCT FIELDS
// ==========================================

export const SEARCH_RELEVANCE_FIELDS = Object.freeze([
  "name",
  "sku",
  "brand",
  "category",
  "description",
  "highlights",
  "specifications",
] as const);

// ==========================================
// 2. SEARCHABLE FIELD TYPE
// ==========================================

export type SearchRelevanceField =
  (typeof SEARCH_RELEVANCE_FIELDS)[number];

// ==========================================
// 3. FIELD WEIGHTS
// ==========================================

const FIELD_WEIGHTS = Object.freeze({
  name: 40,
  sku: 30,
  brand: 20,
  category: 15,
  description: 8,
  highlights: 5,
  specifications: 3,
} as const satisfies Record<SearchRelevanceField, number>);

// ==========================================
// 4. MATCH BONUSES
// ==========================================

const MATCH_BONUSES = Object.freeze({
  EXACT_SKU: 200,
  EXACT_NAME: 100,
  NAME_STARTS_WITH: 40,
  NAME_CONTAINS: 25,
  EXACT_BRAND: 20,
  EXACT_CATEGORY: 15,
} as const);

// ==========================================
// 5. MATCHING POLICIES
// ==========================================

const MATCHING = Object.freeze({
  CASE_INSENSITIVE: true,
  NORMALIZE_WHITESPACE: true,
  DEDUPLICATE_TOKENS: true,
  REQUIRE_ALL_TOKENS: true,
  ALLOW_PARTIAL_MATCHES: true,
  LITERAL_SUBSTRING_MATCHING: true,
  SCORE_FIELD_ONCE_PER_TOKEN: true,
  USE_STRONGEST_NAME_BONUS_ONLY: true,
  EMPTY_QUERY_SCORE: 0,
} as const);

// ==========================================
// 6. RANKING POLICIES
// ==========================================

const RANKING = Object.freeze({
  PRIMARY_SORT: "score-desc",
  TIE_BREAKER: "id-asc",
  RANK_BEFORE_PAGINATION: true,
  EXPLICIT_SORT_TAKES_PRIORITY: true,
} as const);

// ==========================================
// 7. COMPLETE CONFIGURATION
// ==========================================

export const SEARCH_RELEVANCE_CONFIG = Object.freeze({
  VERSION: 1,
  FIELD_WEIGHTS,
  MATCH_BONUSES,
  MATCHING,
  RANKING,
} as const);

// ==========================================
// 8. CONFIGURATION TYPE
// ==========================================

export type SearchRelevanceConfig =
  typeof SEARCH_RELEVANCE_CONFIG;

// ==========================================
// 9. FIELD WEIGHT ACCESSOR
// ==========================================

export function getSearchFieldWeight(
  field: SearchRelevanceField,
): number {
  return SEARCH_RELEVANCE_CONFIG.FIELD_WEIGHTS[field];
}

// ==========================================
// 10. MAXIMUM FIELD SCORE PER TOKEN
// ==========================================

export const MAX_FIELD_SCORE_PER_TOKEN =
  SEARCH_RELEVANCE_FIELDS.reduce(
    (total, field) =>
      total + getSearchFieldWeight(field),
    0,
  );
