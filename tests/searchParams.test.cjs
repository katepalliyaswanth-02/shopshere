const test = require("node:test");
const assert = require("node:assert/strict");

const {
  loadTypeScript,
} = require("./helpers/loadTypeScript.cjs");

const {
  DEFAULT_SEARCH_OPTIONS,
} = loadTypeScript("src/config/search.ts");

const {
  parseSearchParams,
  buildSearchUrl,
  buildKeywordSearchUrl,
  countActiveFilters,
} = loadTypeScript("src/lib/searchParams.ts");

// Test 1
test("empty parameters return defaults", () => {
  assert.deepEqual(
    parseSearchParams({}),
    DEFAULT_SEARCH_OPTIONS
  );
});

// Test 2
test("query whitespace is normalized", () => {
  assert.equal(
    parseSearchParams({
      q: "  bluetooth   speaker  ",
    }).query,
    "bluetooth speaker"
  );
});

// Test 3
test("duplicate query uses first value", () => {
  assert.equal(
    parseSearchParams({
      q: ["headphones", "watch"],
    }).query,
    "headphones"
  );
});

// Test 4
test("category matching is case insensitive", () => {
  assert.equal(
    parseSearchParams({
      category: "electronics",
    }).category,
    "Electronics"
  );
});

// Test 5
test("invalid category returns All", () => {
  assert.equal(
    parseSearchParams({
      category: "invalid",
    }).category,
    "All"
  );
});

// Test 6
test("brand matching is case insensitive", () => {
  assert.equal(
    parseSearchParams({
      brand: "soundwave",
    }).brand,
    "SoundWave"
  );
});

// Test 7
test("invalid brand returns All", () => {
  assert.equal(
    parseSearchParams({
      brand: "invalid",
    }).brand,
    "All"
  );
});

// Test 8
test("valid price parameters are parsed", () => {
  const result = parseSearchParams({
    minPrice: "1000.50",
    maxPrice: "2000",
  });

  assert.equal(result.minPrice, 1000.5);
  assert.equal(result.maxPrice, 2000);
});

// Test 9
test("negative prices are rejected", () => {
  assert.equal(
    parseSearchParams({
      minPrice: "-100",
    }).minPrice,
    null
  );
});

// Test 10
test("malformed prices are rejected", () => {
  for (const value of [
    "abc",
    "Infinity",
    "NaN",
    "1e3",
    "10.123",
    "10000001",
  ]) {
    assert.equal(
      parseSearchParams({
        maxPrice: value,
      }).maxPrice,
      null
    );
  }
});

// Test 11
test("reversed price range is corrected", () => {
  const result = parseSearchParams({
    minPrice: "3000",
    maxPrice: "1000",
  });

  assert.equal(result.minPrice, 1000);
  assert.equal(result.maxPrice, 3000);
});

// Test 12
test("valid minimum rating is parsed", () => {
  assert.equal(
    parseSearchParams({
      rating: "4.5",
    }).minRating,
    4.5
  );
});

// Test 13
test("invalid ratings are rejected", () => {
  for (const rating of [
    "99",
    "-1",
    "abc",
    "Infinity",
  ]) {
    assert.equal(
      parseSearchParams({
        rating,
      }).minRating,
      0
    );
  }
});

// Test 14
test("stock filter parses supported boolean value", () => {
  assert.equal(
    parseSearchParams({
      inStock: "true",
    }).inStockOnly,
    true
  );

  assert.equal(
    parseSearchParams({
      inStock: "random",
    }).inStockOnly,
    false
  );
});

// Test 15
test("valid sorting option is preserved", () => {
  assert.equal(
    parseSearchParams({
      sort: "price-low",
    }).sort,
    "price-low"
  );
});

// Test 16
test("invalid sorting option returns relevance", () => {
  assert.equal(
    parseSearchParams({
      sort: "unknown",
    }).sort,
    "relevance"
  );
});

// Test 17
test("default search URL has no unnecessary parameters", () => {
  assert.equal(
    buildSearchUrl(DEFAULT_SEARCH_OPTIONS),
    "/search"
  );
});

// Test 18
test("keyword search URL safely encodes special characters", () => {
  const url = buildKeywordSearchUrl("A&B + C");

  const parsed = new URL(
    url,
    "http://localhost:3000"
  );

  assert.equal(
    parsed.searchParams.get("q"),
    "A&B + C"
  );
});

// Test 19
test("search options survive URL round trip", () => {
  const options = {
    ...DEFAULT_SEARCH_OPTIONS,
    query: "bluetooth",
    category: "Electronics",
    brand: "SoundWave",
    minPrice: 1000,
    maxPrice: 2000,
    minRating: 4,
    inStockOnly: true,
    sort: "price-low",
  };

  const url = new URL(
    buildSearchUrl(options),
    "http://localhost:3000"
  );

  const parameters = Object.fromEntries(
    url.searchParams.entries()
  );

  assert.deepEqual(
    parseSearchParams(parameters),
    options
  );
});

// Test 20
test("active filter count excludes query and sorting", () => {
  assert.equal(
    countActiveFilters(DEFAULT_SEARCH_OPTIONS),
    0
  );

  assert.equal(
    countActiveFilters({
      ...DEFAULT_SEARCH_OPTIONS,
      query: "bluetooth",
      sort: "price-low",
      category: "Electronics",
      brand: "SoundWave",
      minPrice: 1000,
      maxPrice: 2000,
      minRating: 4,
      inStockOnly: true,
    }),
    6
  );
});
