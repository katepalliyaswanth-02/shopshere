const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

const {
  validateSearchOptions,
} = tsRequire(
  "../src/validations/searchQueryValidation.ts",
  __filename
);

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

// 1. Default options
test("passes converted default options to validator", () => {
  const result = validateSearchOptions(
    createOptions(),
    (query) => query
  );

  assert.deepEqual(result, {
    q: "",
    rating: 0,
    inStock: false,
    sort: "relevance",
    page: 1,
    limit: 12,
  });
});

// 2. Keyword normalization
test("normalizes keyword before validation", () => {
  const result = validateSearchOptions(
    createOptions({
      query: "  Bluetooth   HEADPHONES  ",
    }),
    (query) => query
  );

  assert.equal(result.q, "bluetooth headphones");
});

// 3. Validator execution
test("calls validator exactly once", () => {
  let calls = 0;

  validateSearchOptions(
    createOptions(),
    (query) => {
      calls++;
      return query;
    }
  );

  assert.equal(calls, 1);
});

// 4. Successful result
test("preserves successful validation result", () => {
  const expected = {
    success: true,
    data: { page: 1 },
  };

  const result = validateSearchOptions(
    createOptions(),
    () => expected
  );

  assert.strictEqual(result, expected);
});

// 5. Failed result
test("preserves failed validation result", () => {
  const expected = {
    success: false,
    errors: [
      {
        field: "page",
        message: "Invalid page",
      },
    ],
  };

  const result = validateSearchOptions(
    createOptions({ page: 0 }),
    () => expected
  );

  assert.strictEqual(result, expected);
});

// 6. Invalid pagination
test("passes invalid pagination to validator", () => {
  const result = validateSearchOptions(
    createOptions({
      page: 0,
      limit: 101,
    }),
    (query) => query
  );

  assert.equal(result.page, 0);
  assert.equal(result.limit, 101);
});

// 7. Invalid price range
test("passes invalid price range to validator", () => {
  const result = validateSearchOptions(
    createOptions({
      minPrice: 5000,
      maxPrice: 1000,
    }),
    (query) => query
  );

  assert.equal(result.minPrice, 5000);
  assert.equal(result.maxPrice, 1000);
});

// 8. Input immutability
test("does not mutate original search options", () => {
  const options = createOptions({
    query: " Bluetooth ",
    category: " Electronics ",
  });

  const original = structuredClone(options);

  Object.freeze(options);

  validateSearchOptions(
    options,
    (query) => query
  );

  assert.deepEqual(options, original);
});

// 9. Validator exceptions
test("does not silently swallow validator exceptions", () => {
  assert.throws(
    () => validateSearchOptions(
      createOptions(),
      () => {
        throw new Error("Validation failed");
      }
    ),
    /Validation failed/
  );
});

// 10. Combined filters
test("passes combined filters to validator", () => {
  const result = validateSearchOptions(
    createOptions({
      query: " Bluetooth ",
      category: "Electronics",
      brand: "SoundWave",
      minPrice: 1000,
      maxPrice: 3000,
      minRating: 4.5,
      inStockOnly: true,
      sort: "price-low",
      page: 2,
      limit: 6,
    }),
    (query) => query
  );

  assert.deepEqual(result, {
    q: "bluetooth",
    category: "Electronics",
    brand: "SoundWave",
    minPrice: 1000,
    maxPrice: 3000,
    rating: 4.5,
    inStock: true,
    sort: "price-low",
    page: 2,
    limit: 6,
  });
});