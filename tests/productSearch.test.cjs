const test = require("node:test");
const assert = require("node:assert/strict");

const {
  loadTypeScript,
} = require("./helpers/loadTypeScript.cjs");

const {
  products,
} = loadTypeScript("src/data/products.ts");

const {
  DEFAULT_SEARCH_OPTIONS,
  SEARCH_CONFIG,
} = loadTypeScript("src/config/search.ts");

const {
  normalizeSearchText,
  sanitizeSearchQuery,
  tokenizeSearchQuery,
  getProductSearchText,
  calculateSearchRelevance,
  getSearchCategories,
  getSearchBrands,
  searchProducts,
  getSearchSuggestions,
} = loadTypeScript("src/lib/productSearch.ts");

function search(overrides = {}, catalog = products) {
  return searchProducts(
    {
      ...DEFAULT_SEARCH_OPTIONS,
      ...overrides,
    },
    catalog
  );
}

function ids(result) {
  return result.products.map(
    (product) => product.id
  );
}

// Test 1
test("normalizes capitalization and whitespace", () => {
  assert.equal(
    normalizeSearchText("  HELLO   WORLD  "),
    "hello world"
  );
});

// Test 2
test("sanitizes query whitespace", () => {
  assert.equal(
    sanitizeSearchQuery("  Bluetooth   Speaker  "),
    "Bluetooth Speaker"
  );
});

// Test 3
test("limits search query length", () => {
  assert.equal(
    sanitizeSearchQuery("a".repeat(200)).length,
    SEARCH_CONFIG.MAX_QUERY_LENGTH
  );
});

// Test 4
test("tokenizes unique search words", () => {
  assert.deepEqual(
    tokenizeSearchQuery("Bluetooth bluetooth Speaker"),
    ["bluetooth", "speaker"]
  );
});

// Test 5
test("empty query has no tokens", () => {
  assert.deepEqual(
    tokenizeSearchQuery("   "),
    []
  );
});

// Test 6
test("searchable text includes product name and brand", () => {
  const text = getProductSearchText(products[0]);

  assert.ok(text.includes("headphones"));
  assert.ok(text.includes("soundwave"));
});

// Test 7
test("exact product name has higher relevance", () => {
  const product = products[0];

  assert.ok(
    calculateSearchRelevance(
      product,
      product.name
    ) >
    calculateSearchRelevance(
      product,
      "headphones"
    )
  );
});

// Test 8
test("unmatched keyword has zero relevance", () => {
  assert.equal(
    calculateSearchRelevance(
      products[0],
      "zzzznonexistent123"
    ),
    0
  );
});

// Test 9
test("empty search returns complete catalog", () => {
  assert.equal(
    search().totalResults,
    products.length
  );
});

// Test 10
test("keyword search is case insensitive", () => {
  assert.deepEqual(
    ids(search({ query: "HEADPHONES" })),
    ids(search({ query: "headphones" }))
  );

  assert.ok(
    ids(search({ query: "headphones" })).includes(1)
  );
});

// Test 11
test("multiple search words must match", () => {
  const result = search({
    query: "bluetooth soundwave",
  });

  assert.deepEqual(
    [...ids(result)].sort((a, b) => a - b),
    [1, 5]
  );
});

// Test 12
test("unmatched search returns empty results", () => {
  assert.equal(
    search({
      query: "zzzznonexistent123",
    }).totalResults,
    0
  );
});

// Test 13
test("category filter returns electronics only", () => {
  assert.deepEqual(
    ids(search({
      category: "Electronics",
    })),
    [1, 2, 5]
  );
});

// Test 14
test("brand filter returns SoundWave products", () => {
  assert.deepEqual(
    ids(search({
      brand: "SoundWave",
    })),
    [1, 5]
  );
});

// Test 15
test("minimum price is inclusive", () => {
  assert.deepEqual(
    ids(search({
      minPrice: 2499,
    })),
    [1, 2]
  );
});

// Test 16
test("maximum price is inclusive", () => {
  assert.deepEqual(
    ids(search({
      maxPrice: 699,
    })),
    [6]
  );
});

// Test 17
test("combined price range filters correctly", () => {
  assert.deepEqual(
    ids(search({
      minPrice: 1000,
      maxPrice: 2000,
    })),
    [3, 4, 5]
  );
});

// Test 18
test("minimum rating filter works", () => {
  assert.deepEqual(
    ids(search({
      minRating: 4.5,
    })),
    [1, 3]
  );
});

// Test 19
test("stock filter excludes unavailable products", () => {
  const catalog = [
    {
      ...products[0],
      inStock: false,
    },
    products[1],
  ];

  assert.deepEqual(
    ids(search({
      inStockOnly: true,
    }, catalog)),
    [2]
  );

  assert.equal(
    search({}, catalog).totalResults,
    2
  );
});

// Test 20
test("all filters can be combined", () => {
  assert.deepEqual(
    ids(search({
      query: "bluetooth",
      category: "Electronics",
      brand: "SoundWave",
      minPrice: 1000,
      maxPrice: 2000,
      minRating: 4,
      inStockOnly: true,
    })),
    [5]
  );
});

// Test 21
test("price sorting works in both directions", () => {
  assert.deepEqual(
    ids(search({ sort: "price-low" })),
    [6, 4, 5, 3, 1, 2]
  );

  assert.deepEqual(
    ids(search({ sort: "price-high" })),
    [2, 1, 3, 5, 4, 6]
  );
});

// Test 22
test("rating sorting works in both directions", () => {
  assert.deepEqual(
    ids(search({ sort: "rating-high" })),
    [3, 1, 4, 2, 5, 6]
  );

  assert.deepEqual(
    ids(search({ sort: "rating-low" })),
    [6, 5, 2, 4, 1, 3]
  );
});

// Test 23
test("name sorting works in both directions", () => {
  assert.deepEqual(
    ids(search({ sort: "name-asc" })),
    [6, 4, 3, 5, 2, 1]
  );

  assert.deepEqual(
    ids(search({ sort: "name-desc" })),
    [1, 2, 5, 3, 4, 6]
  );
});

// Test 24
test("search suggestions are limited and relevant", () => {
  assert.deepEqual(
    getSearchSuggestions(""),
    []
  );

  const suggestions =
    getSearchSuggestions("soundwave");

  assert.ok(suggestions.length > 0);

  assert.ok(
    suggestions.length <=
    SEARCH_CONFIG.MAX_SUGGESTIONS
  );

  assert.ok(
    suggestions.every(
      (product) => product.brand === "SoundWave"
    )
  );
});

// Test 25
test("catalog remains unchanged after searching", () => {
  const before = JSON.stringify(products);

  search({ sort: "price-high" });
  search({ category: "Fashion" });

  const categories = getSearchCategories();
  const brands = getSearchBrands();

  assert.ok(categories.includes("All"));
  assert.ok(categories.includes("Electronics"));
  assert.ok(brands.includes("All"));
  assert.ok(brands.includes("SoundWave"));

  assert.equal(
    JSON.stringify(products),
    before
  );
});
