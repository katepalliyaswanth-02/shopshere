const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

const {
  createCatalogSearchParams,
  validateCatalogSearchQuery,
  validateDatabaseSearchOptions,
} = tsRequire(
  "../src/validations/searchQueryValidation.ts",
  __filename
);

const {
  parseProductQuery,
} = tsRequire(
  "../src/validations/productValidation.ts",
  __filename
);

// ==========================================
// TEST HELPERS
// ==========================================

function createOptions(overrides = {}) {
  return {
    query: "",
    category: "All",
    brand: "All",
    minPrice: null,
    maxPrice: null,
    minRating: 0,
    inStockOnly: false,
    sort: "relevance",
    page: 1,
    limit: 12,
    ...overrides,
  };
}

function createQuery(overrides = {}) {
  return {
    q: "",
    rating: 0,
    inStock: false,
    sort: "relevance",
    page: 1,
    limit: 12,
    ...overrides,
  };
}

function expectSuccess(result) {
  assert.equal(
    result.success,
    true,
    JSON.stringify(result)
  );

  return result.data;
}

function expectFailure(result, field) {
  assert.equal(result.success, false);

  assert.ok(Array.isArray(result.issues));

  assert.ok(
    result.issues.some(
      (issue) => issue.field === field
    ),
    `Expected validation issue for ${field}`
  );
}

// ==========================================
// 1. URL PARAMETER CONVERSION
// ==========================================

test("creates URLSearchParams from catalog query", () => {
  const params = createCatalogSearchParams(
    createQuery()
  );

  assert.ok(params instanceof URLSearchParams);

  assert.equal(params.get("q"), "");
  assert.equal(params.get("rating"), "0");
  assert.equal(params.get("inStock"), "false");
  assert.equal(params.get("sort"), "relevance");
  assert.equal(params.get("page"), "1");
  assert.equal(params.get("limit"), "12");
});

// ==========================================
// 2. OPTIONAL FILTERS
// ==========================================

test("omits undefined optional filters", () => {
  const params = createCatalogSearchParams(
    createQuery()
  );

  assert.equal(params.has("category"), false);
  assert.equal(params.has("brand"), false);
  assert.equal(params.has("minPrice"), false);
  assert.equal(params.has("maxPrice"), false);
});

// ==========================================
// 3. ZERO PRICE
// ==========================================

test("preserves zero price during serialization", () => {
  const params = createCatalogSearchParams(
    createQuery({ minPrice: 0 })
  );

  assert.equal(params.get("minPrice"), "0");
});

// ==========================================
// 4. SPECIAL CHARACTERS
// ==========================================

test("preserves special characters in keyword", () => {
  const params = createCatalogSearchParams(
    createQuery({ q: "usb-c & 100%" })
  );

  assert.equal(params.get("q"), "usb-c & 100%");
});

// ==========================================
// 5. DEFAULT OPTIONS
// ==========================================

test("validates default search options", () => {
  const data = expectSuccess(
    validateDatabaseSearchOptions(createOptions())
  );

  assert.equal(data.q, "");
  assert.equal(data.rating, 0);
  assert.equal(data.inStock, false);
  assert.equal(data.sort, "relevance");
  assert.equal(data.page, 1);
  assert.equal(data.limit, 12);
});

// ==========================================
// 6. KEYWORD NORMALIZATION
// ==========================================

test("validates normalized search keyword", () => {
  const data = expectSuccess(
    validateDatabaseSearchOptions(
      createOptions({
        query: "  Bluetooth   HEADPHONES  ",
      })
    )
  );

  assert.equal(data.q, "bluetooth headphones");
});

// ==========================================
// 7. COMBINED FILTERS
// ==========================================

test("validates combined search filters", () => {
  const data = expectSuccess(
    validateDatabaseSearchOptions(
      createOptions({
        query: "Bluetooth",
        category: "Electronics",
        brand: "SoundWave",
        minPrice: 1000,
        maxPrice: 3000,
        minRating: 4.5,
        inStockOnly: true,
        sort: "price-low",
        page: 2,
        limit: 6,
      })
    )
  );

  assert.equal(data.q, "bluetooth");
  assert.equal(data.category, "Electronics");
  assert.equal(data.brand, "SoundWave");
  assert.equal(data.minPrice, 1000);
  assert.equal(data.maxPrice, 3000);
  assert.equal(data.rating, 4.5);
  assert.equal(data.inStock, true);
  assert.equal(data.sort, "price-low");
  assert.equal(data.page, 2);
  assert.equal(data.limit, 6);
});

// ==========================================
// 8. DECIMAL PRICE
// ==========================================

test("accepts valid decimal price", () => {
  const data = expectSuccess(
    validateDatabaseSearchOptions(
      createOptions({ minPrice: 999.99 })
    )
  );

  assert.equal(data.minPrice, 999.99);
});

// ==========================================
// 9. NEGATIVE PRICE
// ==========================================

test("rejects negative minimum price", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ minPrice: -100 })
    ),
    "minPrice"
  );
});

// ==========================================
// 10. EXCESSIVE DECIMAL PRECISION
// ==========================================

test("rejects price with more than two decimal places", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ minPrice: 100.123 })
    ),
    "minPrice"
  );
});

// ==========================================
// 11. REVERSED PRICE RANGE
// ==========================================

test("rejects reversed price range", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({
        minPrice: 5000,
        maxPrice: 1000,
      })
    ),
    "maxPrice"
  );
});

// ==========================================
// 12. EXCESSIVE PRICE
// ==========================================

test("rejects price above maximum", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ maxPrice: 10000001 })
    ),
    "maxPrice"
  );
});

// ==========================================
// 13. INVALID RATING
// ==========================================

test("rejects rating above five", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ minRating: 6 })
    ),
    "rating"
  );
});

// ==========================================
// 14. NEGATIVE RATING
// ==========================================

test("rejects negative rating", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ minRating: -1 })
    ),
    "rating"
  );
});

// ==========================================
// 15. INVALID PAGE
// ==========================================

test("rejects page zero", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ page: 0 })
    ),
    "page"
  );
});

// ==========================================
// 16. FRACTIONAL PAGE
// ==========================================

test("rejects fractional page", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ page: 1.5 })
    ),
    "page"
  );
});

// ==========================================
// 17. EXCESSIVE LIMIT
// ==========================================

test("rejects limit above one hundred", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ limit: 101 })
    ),
    "limit"
  );
});

// ==========================================
// 18. INVALID SORT
// ==========================================

test("rejects unsupported sorting option", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({ sort: "random" })
    ),
    "sort"
  );
});

// ==========================================
// 19. LONG KEYWORD
// ==========================================

test("rejects excessive keyword length", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({
        query: "a".repeat(101),
      })
    ),
    "q"
  );
});

// ==========================================
// 20. LONG CATEGORY
// ==========================================

test("rejects excessive category length", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({
        category: "a".repeat(121),
      })
    ),
    "category"
  );
});

// ==========================================
// 21. LONG BRAND
// ==========================================

test("rejects excessive brand length", () => {
  expectFailure(
    validateDatabaseSearchOptions(
      createOptions({
        brand: "a".repeat(121),
      })
    ),
    "brand"
  );
});

// ==========================================
// 22. NON-FINITE NUMBERS
// ==========================================

test("rejects non-finite numeric values", () => {
  for (const value of [NaN, Infinity, -Infinity]) {
    expectFailure(
      validateDatabaseSearchOptions(
        createOptions({ minPrice: value })
      ),
      "minPrice"
    );
  }
});

// ==========================================
// 23. VALIDATION BOUNDARIES
// ==========================================

test("accepts valid maximum boundaries", () => {
  const data = expectSuccess(
    validateDatabaseSearchOptions(
      createOptions({
        query: "a".repeat(100),
        minPrice: 0,
        maxPrice: 10000000,
        minRating: 5,
        page: 10000,
        limit: 100,
      })
    )
  );

  assert.equal(data.q.length, 100);
  assert.equal(data.minPrice, 0);
  assert.equal(data.maxPrice, 10000000);
  assert.equal(data.rating, 5);
  assert.equal(data.page, 10000);
  assert.equal(data.limit, 100);
});

// ==========================================
// 24. SHARED VALIDATOR PARITY
// ==========================================

test("returns same result as existing catalog validator", () => {
  const queries = [
    createQuery(),
    createQuery({ q: "bluetooth" }),
    createQuery({ page: 0 }),
    createQuery({ limit: 101 }),
    createQuery({ rating: 6 }),
    createQuery({
      minPrice: 5000,
      maxPrice: 1000,
    }),
  ];

  for (const query of queries) {
    const expected = parseProductQuery(
      createCatalogSearchParams(query)
    );

    const actual = validateCatalogSearchQuery(query);

    assert.deepEqual(actual, expected);
  }
});

// ==========================================
// 25. INPUT IMMUTABILITY
// ==========================================

test("does not mutate original search options", () => {
  const options = createOptions({
    query: " Bluetooth ",
    category: " Electronics ",
  });

  const original = structuredClone(options);

  Object.freeze(options);

  expectSuccess(
    validateDatabaseSearchOptions(options)
  );

  assert.deepEqual(options, original);
});