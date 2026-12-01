
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

const {
  SEARCH_RELEVANCE_FIELDS,
  SEARCH_RELEVANCE_CONFIG,
  MAX_FIELD_SCORE_PER_TOKEN,
  getSearchFieldWeight,
} = tsRequire(
  "../src/config/searchRelevanceConfig.ts",
  __filename,
);

const {
  FIELD_WEIGHTS,
  MATCH_BONUSES,
  MATCHING,
  RANKING,
} = SEARCH_RELEVANCE_CONFIG;

// ==========================================
// 1. CONFIGURATION VERSION
// ==========================================

test("01 - configuration version is correct", () => {
  assert.equal(SEARCH_RELEVANCE_CONFIG.VERSION, 1);
});

// ==========================================
// 2. SEARCHABLE FIELDS
// ==========================================

test("02 - exactly seven searchable fields exist", () => {
  assert.equal(SEARCH_RELEVANCE_FIELDS.length, 7);
});

test("03 - searchable field names are correct", () => {
  assert.deepEqual(SEARCH_RELEVANCE_FIELDS, [
    "name",
    "sku",
    "brand",
    "category",
    "description",
    "highlights",
    "specifications",
  ]);
});

test("04 - searchable fields contain no duplicates", () => {
  assert.equal(
    new Set(SEARCH_RELEVANCE_FIELDS).size,
    SEARCH_RELEVANCE_FIELDS.length,
  );
});

// ==========================================
// 3. FIELD WEIGHTS
// ==========================================

test("05 - all field weights are correct", () => {
  assert.deepEqual(FIELD_WEIGHTS, {
    name: 40,
    sku: 30,
    brand: 20,
    category: 15,
    description: 8,
    highlights: 5,
    specifications: 3,
  });
});

test("06 - every searchable field has a weight", () => {
  assert.deepEqual(
    Object.keys(FIELD_WEIGHTS).sort(),
    [...SEARCH_RELEVANCE_FIELDS].sort(),
  );
});

test("07 - all field weights are positive integers", () => {
  for (const weight of Object.values(FIELD_WEIGHTS)) {
    assert.equal(Number.isInteger(weight), true);
    assert.ok(weight > 0);
  }
});

test("08 - field weights follow the expected priority", () => {
  const weights = SEARCH_RELEVANCE_FIELDS.map(
    getSearchFieldWeight,
  );

  for (let index = 1; index < weights.length; index++) {
    assert.ok(weights[index - 1] > weights[index]);
  }
});

test("09 - field weight accessor returns correct values", () => {
  for (const field of SEARCH_RELEVANCE_FIELDS) {
    assert.equal(
      getSearchFieldWeight(field),
      FIELD_WEIGHTS[field],
    );
  }
});

test("10 - maximum field score per token is 121", () => {
  assert.equal(MAX_FIELD_SCORE_PER_TOKEN, 121);
});

// ==========================================
// 4. MATCH BONUSES
// ==========================================

test("11 - all six matching bonuses are correct", () => {
  assert.deepEqual(MATCH_BONUSES, {
    EXACT_SKU: 200,
    EXACT_NAME: 100,
    NAME_STARTS_WITH: 40,
    NAME_CONTAINS: 25,
    EXACT_BRAND: 20,
    EXACT_CATEGORY: 15,
  });
});

test("12 - all matching bonuses are positive integers", () => {
  for (const bonus of Object.values(MATCH_BONUSES)) {
    assert.equal(Number.isInteger(bonus), true);
    assert.ok(bonus > 0);
  }
});

test("13 - exact SKU bonus exceeds exact name bonus", () => {
  assert.ok(
    MATCH_BONUSES.EXACT_SKU >
      MATCH_BONUSES.EXACT_NAME,
  );
});

test("14 - name bonuses follow strongest match priority", () => {
  assert.ok(
    MATCH_BONUSES.EXACT_NAME >
      MATCH_BONUSES.NAME_STARTS_WITH,
  );

  assert.ok(
    MATCH_BONUSES.NAME_STARTS_WITH >
      MATCH_BONUSES.NAME_CONTAINS,
  );
});

// ==========================================
// 5. MATCHING POLICIES
// ==========================================

test("15 - normalization and token policies are enabled", () => {
  assert.equal(MATCHING.CASE_INSENSITIVE, true);
  assert.equal(MATCHING.NORMALIZE_WHITESPACE, true);
  assert.equal(MATCHING.DEDUPLICATE_TOKENS, true);
  assert.equal(MATCHING.REQUIRE_ALL_TOKENS, true);
});

test("16 - literal and partial matching policies are enabled", () => {
  assert.equal(MATCHING.ALLOW_PARTIAL_MATCHES, true);
  assert.equal(MATCHING.LITERAL_SUBSTRING_MATCHING, true);
});

test("17 - scoring policies prevent duplicate inflation", () => {
  assert.equal(
    MATCHING.SCORE_FIELD_ONCE_PER_TOKEN,
    true,
  );

  assert.equal(
    MATCHING.USE_STRONGEST_NAME_BONUS_ONLY,
    true,
  );

  assert.equal(MATCHING.EMPTY_QUERY_SCORE, 0);
});

// ==========================================
// 6. RANKING POLICIES
// ==========================================

test("18 - ranking policies are correct", () => {
  assert.deepEqual(RANKING, {
    PRIMARY_SORT: "score-desc",
    TIE_BREAKER: "id-asc",
    RANK_BEFORE_PAGINATION: true,
    EXPLICIT_SORT_TAKES_PRIORITY: true,
  });
});

// ==========================================
// 7. RUNTIME IMMUTABILITY
// ==========================================

test("19 - configuration and nested objects are frozen", () => {
  const objects = [
    SEARCH_RELEVANCE_FIELDS,
    SEARCH_RELEVANCE_CONFIG,
    FIELD_WEIGHTS,
    MATCH_BONUSES,
    MATCHING,
    RANKING,
  ];

  for (const object of objects) {
    assert.equal(Object.isFrozen(object), true);
  }
});

test("20 - accidental runtime modifications are rejected", () => {
  assert.throws(() => {
    FIELD_WEIGHTS.name = 999;
  }, TypeError);

  assert.throws(() => {
    MATCH_BONUSES.EXACT_SKU = 999;
  }, TypeError);

  assert.throws(() => {
    MATCHING.REQUIRE_ALL_TOKENS = false;
  }, TypeError);

  assert.throws(() => {
    RANKING.TIE_BREAKER = "id-desc";
  }, TypeError);

  assert.throws(() => {
    SEARCH_RELEVANCE_CONFIG.VERSION = 2;
  }, TypeError);

  assert.throws(() => {
    SEARCH_RELEVANCE_FIELDS.push("unknown");
  }, TypeError);

  assert.equal(FIELD_WEIGHTS.name, 40);
  assert.equal(MATCH_BONUSES.EXACT_SKU, 200);
  assert.equal(MATCHING.REQUIRE_ALL_TOKENS, true);
  assert.equal(RANKING.TIE_BREAKER, "id-asc");
  assert.equal(SEARCH_RELEVANCE_CONFIG.VERSION, 1);
  assert.equal(SEARCH_RELEVANCE_FIELDS.length, 7);
});
