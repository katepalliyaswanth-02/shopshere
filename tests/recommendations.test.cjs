const test = require("node:test");
const assert = require("node:assert/strict");

const {
  loadTypeScript,
} = require("./helpers/loadTypeScript.cjs");

const {
  products,
} = loadTypeScript("src/data/products.ts");

const {
  RECOMMENDATION_CONFIG,
} = loadTypeScript("src/config/recommendations.ts");

const {
  normalizeRecommendationLimit,
  calculatePriceSimilarity,
  scoreRecommendation,
  getRelatedRecommendations,
  getRelatedProducts,
} = loadTypeScript("src/lib/recommendations.ts");

const headphones = products.find(
  (product) => product.id === 1
);

const speaker = products.find(
  (product) => product.id === 5
);

// Test 1
test("default recommendation limit is four", () => {
  assert.equal(
    normalizeRecommendationLimit(),
    4
  );
});

// Test 2
test("invalid recommendation limits use defaults", () => {
  for (const value of [
    -1,
    1.5,
    NaN,
    Infinity,
  ]) {
    assert.equal(
      normalizeRecommendationLimit(value),
      RECOMMENDATION_CONFIG.DEFAULT_LIMIT
    );
  }
});

// Test 3
test("recommendation limit is capped", () => {
  assert.equal(
    normalizeRecommendationLimit(100),
    RECOMMENDATION_CONFIG.MAX_LIMIT
  );
});

// Test 4
test("equal prices have full similarity", () => {
  assert.equal(
    calculatePriceSimilarity(1000, 1000),
    1
  );

  assert.equal(
    calculatePriceSimilarity(0, 0),
    1
  );
});

// Test 5
test("price similarity is symmetric", () => {
  assert.equal(
    calculatePriceSimilarity(1000, 2000),
    calculatePriceSimilarity(2000, 1000)
  );

  assert.equal(
    calculatePriceSimilarity(1000, 2000),
    0.5
  );
});

// Test 6
test("invalid prices return zero similarity", () => {
  assert.equal(
    calculatePriceSimilarity(-1, 1000),
    0
  );

  assert.equal(
    calculatePriceSimilarity(NaN, 1000),
    0
  );
});

// Test 7
test("same category and brand receive matching reasons", () => {
  const result = scoreRecommendation(
    headphones,
    speaker
  );

  assert.ok(
    result.reasons.includes("same-category")
  );

  assert.ok(
    result.reasons.includes("same-brand")
  );
});

// Test 8
test("recommendation scores remain between zero and 100", () => {
  for (const current of products) {
    for (const candidate of products) {
      const result = scoreRecommendation(
        current,
        candidate
      );

      assert.ok(result.score >= 0);
      assert.ok(result.score <= 100);
    }
  }
});

// Test 9
test("headphones prioritize Bluetooth Speaker", () => {
  assert.equal(
    getRelatedProducts(1)[0].id,
    5
  );
});

// Test 10
test("current product is never recommended", () => {
  for (const product of products) {
    const results = getRelatedProducts(
      product.id
    );

    assert.ok(
      results.every(
        (candidate) => candidate.id !== product.id
      )
    );
  }
});

// Test 11
test("default recommendations contain four products", () => {
  assert.equal(
    getRelatedProducts(1).length,
    4
  );
});

// Test 12
test("custom recommendation limit is respected", () => {
  assert.equal(
    getRelatedProducts(1, { limit: 2 }).length,
    2
  );
});

// Test 13
test("zero limit returns empty recommendations", () => {
  assert.deepEqual(
    getRelatedProducts(1, { limit: 0 }),
    []
  );
});

// Test 14
test("unknown product returns no recommendations", () => {
  assert.deepEqual(
    getRelatedProducts(999999),
    []
  );
});

// Test 15
test("unavailable products are excluded by default", () => {
  const catalog = [
    headphones,
    {
      ...speaker,
      inStock: false,
    },
  ];

  assert.deepEqual(
    getRelatedProducts(1, {}, catalog),
    []
  );
});

// Test 16
test("stock exclusion can be disabled explicitly", () => {
  const catalog = [
    headphones,
    {
      ...speaker,
      inStock: false,
    },
  ];

  const results = getRelatedProducts(
    1,
    { inStockOnly: false },
    catalog
  );

  assert.equal(results.length, 1);
  assert.equal(results[0].id, 5);
});

// Test 17
test("duplicate product IDs are excluded", () => {
  const catalog = [
    headphones,
    speaker,
    { ...speaker },
  ];

  const results = getRelatedProducts(
    1,
    { limit: 10 },
    catalog
  );

  assert.equal(results.length, 1);
});

// Test 18
test("recommendations are sorted by descending score", () => {
  const results = getRelatedRecommendations(
    1,
    { limit: 12 }
  );

  for (let index = 1; index < results.length; index++) {
    assert.ok(
      results[index - 1].score >=
      results[index].score
    );
  }
});

// Test 19
test("recommendations do not mutate the catalog", () => {
  const before = JSON.stringify(products);

  for (const product of products) {
    getRelatedProducts(product.id);
  }

  assert.equal(
    JSON.stringify(products),
    before
  );
});

// Test 20
test("empty and single-product catalogs are handled", () => {
  assert.deepEqual(
    getRelatedProducts(1, {}, []),
    []
  );

  assert.deepEqual(
    getRelatedProducts(1, {}, [headphones]),
    []
  );
});
