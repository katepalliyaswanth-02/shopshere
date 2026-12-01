const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

// ==========================================
// 1. IMPORT EXISTING VALIDATION MODULES
// ==========================================

const {
  parseProductQuery,
  CATALOG_API_CONFIG,
} = tsRequire(
  "../src/validations/productValidation.ts",
  __filename
);

const {
  normalizeSearchKeyword,
} = tsRequire(
  "../src/validations/searchQueryNormalization.ts",
  __filename
);

const {
  convertSearchOptionsToQuery,
} = tsRequire(
  "../src/validations/searchQueryConversion.ts",
  __filename
);

const {
  validateDatabaseSearchOptions,
} = tsRequire(
  "../src/validations/searchQueryValidation.ts",
  __filename
);

const {
  validateRawSearchQuery,
} = tsRequire(
  "../src/validations/searchRawQueryValidation.ts",
  __filename
);

const {
  validateSearchPagination,
  createSearchPaginationWindow,
  createSearchPaginationMeta,
} = tsRequire(
  "../src/validations/searchPagination.ts",
  __filename
);

// ==========================================
// 2. TEST HELPERS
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
    page: CATALOG_API_CONFIG.DEFAULT_PAGE,
    limit: CATALOG_API_CONFIG.DEFAULT_LIMIT,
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

  const issue = result.issues.find(
    (item) => item.field === field
  );

  assert.ok(
    issue,
    `Expected validation issue for ${field}`
  );

  assert.equal(typeof issue.message, "string");
  assert.ok(issue.message.length > 0);

  return issue;
}

function validateTyped(overrides = {}) {
  return validateDatabaseSearchOptions(
    createOptions(overrides)
  );
}

function validateRaw(query) {
  return validateRawSearchQuery(
    new URLSearchParams(query)
  );
}

function compareQueries(typed, raw) {
  const typedData = expectSuccess(
    validateTyped(typed)
  );

  const rawData = expectSuccess(
    validateRaw(raw)
  );

  assert.deepEqual(typedData, rawData);

  return typedData;
}

// ==========================================
// GROUP A: SUCCESSFUL VALIDATION PIPELINES
// TESTS 1–8
// ==========================================

test("01 - validates default typed search pipeline", () => {
  const data = expectSuccess(validateTyped());

  assert.equal(data.q, "");
  assert.equal(data.page, 1);
  assert.equal(data.limit, 12);
  assert.equal(data.rating, 0);
  assert.equal(data.inStock, false);
  assert.equal(data.sort, "relevance");
});

test("02 - validates normalized keyword pipeline", () => {
  const options = createOptions({
    query: "  Bluetooth   HEADPHONES  ",
  });

  const normalized = normalizeSearchKeyword(
    options.query
  );

  const converted = convertSearchOptionsToQuery(
    options
  );

  const validated = expectSuccess(
    validateDatabaseSearchOptions(options)
  );

  assert.equal(normalized, "bluetooth headphones");
  assert.equal(converted.q, normalized);
  assert.equal(validated.q, normalized);
});

test("03 - validates category and brand pipeline", () => {
  const data = expectSuccess(
    validateTyped({
      category: "  Electronics  ",
      brand: "  SoundWave  ",
    })
  );

  assert.equal(data.category, "Electronics");
  assert.equal(data.brand, "SoundWave");
});

test("04 - validates decimal price pipeline", () => {
  const data = expectSuccess(
    validateTyped({
      minPrice: 999.99,
      maxPrice: 2499.50,
    })
  );

  assert.equal(data.minPrice, 999.99);
  assert.equal(data.maxPrice, 2499.50);
});

test("05 - preserves zero price boundary", () => {
  const data = expectSuccess(
    validateTyped({
      minPrice: 0,
      maxPrice: 0,
    })
  );

  assert.equal(data.minPrice, 0);
  assert.equal(data.maxPrice, 0);
});

test("06 - validates rating and stock pipeline", () => {
  const data = expectSuccess(
    validateTyped({
      minRating: 4.5,
      inStockOnly: true,
    })
  );

  assert.equal(data.rating, 4.5);
  assert.equal(data.inStock, true);
});

test("07 - validates all supported sorting options", () => {
  const sorts = [
    "relevance",
    "price-low",
    "price-high",
    "rating-high",
    "rating-low",
    "name-asc",
    "name-desc",
  ];

  for (const sort of sorts) {
    const data = expectSuccess(
      validateTyped({ sort })
    );

    assert.equal(data.sort, sort);
  }
});

test("08 - validates complete combined search pipeline", () => {
  const data = expectSuccess(
    validateTyped({
      query: "  BLUETOOTH  ",
      category: "Electronics",
      brand: "SoundWave",
      minPrice: 1000,
      maxPrice: 5000,
      minRating: 4,
      inStockOnly: true,
      sort: "price-low",
      page: 2,
      limit: 6,
    })
  );

  assert.deepEqual(data, {
    q: "bluetooth",
    category: "Electronics",
    brand: "SoundWave",
    minPrice: 1000,
    maxPrice: 5000,
    rating: 4,
    inStock: true,
    sort: "price-low",
    page: 2,
    limit: 6,
  });
});

// ==========================================
// GROUP B: TYPED AND RAW QUERY COMPATIBILITY
// TESTS 9–15
// ==========================================

test("09 - default typed and raw queries agree", () => {
  compareQueries({}, "");
});

test("10 - normalized typed and raw keywords agree", () => {
  compareQueries(
    { query: "  Bluetooth   HEADPHONES  " },
    "q=Bluetooth+++HEADPHONES"
  );
});

test("11 - typed and raw category filters agree", () => {
  compareQueries(
    {
      category: "Electronics",
      brand: "SoundWave",
    },
    "category=Electronics&brand=SoundWave"
  );
});

test("12 - typed and raw numeric filters agree", () => {
  compareQueries(
    {
      minPrice: 1000.25,
      maxPrice: 5000,
      minRating: 4.5,
    },
    "minPrice=1000.25&maxPrice=5000&rating=4.5"
  );
});

test("13 - typed and raw pagination agree", () => {
  compareQueries(
    {
      page: 3,
      limit: 24,
      sort: "rating-high",
    },
    "page=3&limit=24&sort=rating-high"
  );
});

test("14 - typed and raw stock filters agree", () => {
  for (const inStockOnly of [true, false]) {
    compareQueries(
      { inStockOnly },
      `inStock=${inStockOnly}`
    );
  }
});

test("15 - encoded special characters remain compatible", () => {
  compareQueries(
    { query: "USB-C & 100%" },
    "q=USB-C%20%26%20100%25"
  );
});

// ==========================================
// GROUP C: INVALID INPUT AND BOUNDARIES
// TESTS 16–25
// ==========================================

test("16 - rejects excessive keyword length", () => {
  const query = "a".repeat(
    CATALOG_API_CONFIG.MAX_QUERY_LENGTH + 1
  );

  expectFailure(
    validateTyped({ query }),
    "q"
  );

  expectFailure(
    validateRawSearchQuery({ q: query }),
    "q"
  );
});

test("17 - rejects excessive filter length", () => {
  const filter = "a".repeat(
    CATALOG_API_CONFIG.MAX_FILTER_LENGTH + 1
  );

  expectFailure(
    validateTyped({ category: filter }),
    "category"
  );

  expectFailure(
    validateRawSearchQuery({ brand: filter }),
    "brand"
  );
});

test("18 - rejects negative prices across entry points", () => {
  expectFailure(
    validateTyped({ minPrice: -1 }),
    "minPrice"
  );

  expectFailure(
    validateRaw("minPrice=-1"),
    "minPrice"
  );
});

test("19 - rejects excessive price boundaries", () => {
  const price = CATALOG_API_CONFIG.MAX_PRICE + 1;

  expectFailure(
    validateTyped({ maxPrice: price }),
    "maxPrice"
  );

  expectFailure(
    validateRaw(`maxPrice=${price}`),
    "maxPrice"
  );
});

test("20 - rejects excessive decimal precision", () => {
  expectFailure(
    validateTyped({ minPrice: 10.123 }),
    "minPrice"
  );

  expectFailure(
    validateRaw("minPrice=10.123"),
    "minPrice"
  );
});

test("21 - rejects reversed price ranges", () => {
  expectFailure(
    validateTyped({
      minPrice: 5000,
      maxPrice: 1000,
    }),
    "maxPrice"
  );

  expectFailure(
    validateRaw("minPrice=5000&maxPrice=1000"),
    "maxPrice"
  );
});

test("22 - rejects invalid rating boundaries", () => {
  for (const rating of [-1, 5.1, 6]) {
    expectFailure(
      validateTyped({ minRating: rating }),
      "rating"
    );

    expectFailure(
      validateRaw(`rating=${rating}`),
      "rating"
    );
  }
});

test("23 - rejects invalid sorting values", () => {
  expectFailure(
    validateTyped({ sort: "random" }),
    "sort"
  );

  expectFailure(
    validateRaw("sort=random"),
    "sort"
  );
});

test("24 - rejects non-finite numeric filters", () => {
  for (const value of [NaN, Infinity, -Infinity]) {
    expectFailure(
      validateTyped({ minPrice: value }),
      "minPrice"
    );

    expectFailure(
      validateTyped({ minRating: value }),
      "rating"
    );
  }
});

test("25 - accepts maximum valid filter boundaries", () => {
  const keyword = "a".repeat(
    CATALOG_API_CONFIG.MAX_QUERY_LENGTH
  );

  const category = "b".repeat(
    CATALOG_API_CONFIG.MAX_FILTER_LENGTH
  );

  const data = expectSuccess(
    validateTyped({
      query: keyword,
      category,
      minPrice: 0,
      maxPrice: CATALOG_API_CONFIG.MAX_PRICE,
      minRating: 5,
    })
  );

  assert.equal(data.q, keyword);
  assert.equal(data.category, category);
  assert.equal(data.rating, 5);

  assert.equal(
    data.maxPrice,
    CATALOG_API_CONFIG.MAX_PRICE
  );
});

// ==========================================
// GROUP D: DUPLICATE AND UNKNOWN PARAMETERS
// TESTS 26–30
// ==========================================

test("26 - rejects duplicate values in raw URL", () => {
  const result = validateRaw(
    "q=phone&q=laptop"
  );

  const issue = expectFailure(result, "q");

  assert.equal(
    issue.message,
    "Duplicate query parameters are not allowed."
  );
});

test("27 - rejects duplicate Next.js parameter arrays", () => {
  const result = validateRawSearchQuery({
    page: ["1", "2"],
    limit: ["12", "24"],
  });

  expectFailure(result, "page");
  expectFailure(result, "limit");
});

test("28 - rejects unsupported query fields", () => {
  const result = validateRaw(
    "q=phone&admin=true&debug=true"
  );

  expectFailure(result, "admin");
  expectFailure(result, "debug");
});

test("29 - preserves shared validator failure parity", () => {
  const cases = [
    "page=0",
    "limit=101",
    "rating=6",
    "inStock=yes",
    "q=phone&q=laptop",
    "admin=true",
    "minPrice=5000&maxPrice=1000",
  ];

  for (const query of cases) {
    const expected = parseProductQuery(
      new URLSearchParams(query)
    );

    const actual = validateRaw(query);

    assert.equal(expected.success, false);
    assert.deepEqual(actual, expected);
  }
});

test("30 - preserves duplicate validation precedence", () => {
  const result = validateRaw(
    "page=1&page=2&admin=true"
  );

  expectFailure(result, "page");

  assert.equal(
    result.issues.some(
      (issue) => issue.field === "admin"
    ),
    false
  );
});

// ==========================================
// GROUP E: PAGINATION INTEGRATION
// TESTS 31–36
// ==========================================

test("31 - converts typed query to database window", () => {
  const query = expectSuccess(
    validateTyped({
      page: 3,
      limit: 12,
    })
  );

  const window = expectSuccess(
    createSearchPaginationWindow(query)
  );

  assert.deepEqual(window, {
    page: 3,
    limit: 12,
    skip: 24,
    take: 12,
  });
});

test("32 - converts raw query to database window", () => {
  const query = expectSuccess(
    validateRaw("q=bluetooth&page=2&limit=6")
  );

  const window = expectSuccess(
    createSearchPaginationWindow(query)
  );

  assert.equal(query.q, "bluetooth");
  assert.equal(window.skip, 6);
  assert.equal(window.take, 6);
});

test("33 - validates maximum pagination pipeline", () => {
  const query = expectSuccess(
    validateTyped({
      page: CATALOG_API_CONFIG.MAX_PAGE,
      limit: CATALOG_API_CONFIG.MAX_LIMIT,
    })
  );

  const window = expectSuccess(
    createSearchPaginationWindow(query)
  );

  assert.equal(
    window.skip,
    (CATALOG_API_CONFIG.MAX_PAGE - 1) *
      CATALOG_API_CONFIG.MAX_LIMIT
  );

  assert.ok(Number.isSafeInteger(window.skip));
});

test("34 - rejects invalid pagination across entry points", () => {
  const options = {
    page: 0,
    limit: 101,
  };

  const results = [
    validateTyped(options),
    validateRaw("page=0&limit=101"),
    validateSearchPagination(options),
    createSearchPaginationWindow(options),
    createSearchPaginationMeta(options, 60),
  ];

  for (const result of results) {
    expectFailure(result, "page");
    expectFailure(result, "limit");
  }
});

test("35 - builds consistent pagination metadata", () => {
  const query = expectSuccess(
    validateRaw("page=2&limit=12")
  );

  const window = expectSuccess(
    createSearchPaginationWindow(query)
  );

  const metadata = expectSuccess(
    createSearchPaginationMeta(query, 50)
  );

  assert.equal(window.skip, 12);
  assert.equal(metadata.page, window.page);
  assert.equal(metadata.limit, window.take);
  assert.equal(metadata.totalPages, 5);
  assert.equal(metadata.hasNextPage, true);
  assert.equal(metadata.hasPreviousPage, true);
});

test("36 - handles empty and out-of-range results", () => {
  const query = expectSuccess(
    validateRaw("page=4&limit=2")
  );

  const empty = expectSuccess(
    createSearchPaginationMeta(query, 0)
  );

  const beyond = expectSuccess(
    createSearchPaginationMeta(query, 6)
  );

  assert.equal(empty.totalPages, 0);
  assert.equal(empty.hasNextPage, false);
  assert.equal(empty.hasPreviousPage, false);

  assert.equal(beyond.page, 4);
  assert.equal(beyond.totalPages, 3);
  assert.equal(beyond.hasNextPage, false);
  assert.equal(beyond.hasPreviousPage, true);
});

// ==========================================
// GROUP F: IMMUTABILITY AND REPEATABILITY
// TESTS 37–40
// ==========================================

test("37 - typed pipeline preserves original input", () => {
  const input = Object.freeze(
    createOptions({
      query: "  Bluetooth  ",
      category: " Electronics ",
      page: 2,
    })
  );

  const original = structuredClone(input);

  expectSuccess(
    validateDatabaseSearchOptions(input)
  );

  assert.deepEqual(input, original);
});

test("38 - raw pipeline preserves original input", () => {
  const input = new URLSearchParams(
    "q=Bluetooth&page=2&limit=12"
  );

  const original = input.toString();

  expectSuccess(
    validateRawSearchQuery(input)
  );

  assert.equal(input.toString(), original);
});

test("39 - repeated validation produces identical results", () => {
  const input = createOptions({
    query: "Bluetooth",
    minPrice: 1000,
    maxPrice: 5000,
    page: 2,
  });

  const first = validateDatabaseSearchOptions(input);

  for (let index = 0; index < 20; index++) {
    const current = validateDatabaseSearchOptions(input);

    assert.deepEqual(current, first);
  }

  expectSuccess(first);
});

test("40 - failed validation does not affect later requests", () => {
  expectFailure(
    validateTyped({ page: 0 }),
    "page"
  );

  expectFailure(
    validateRaw("q=phone&q=laptop"),
    "q"
  );

  const valid = expectSuccess(
    validateTyped({
      query: "Bluetooth",
      page: 1,
      limit: 12,
    })
  );

  assert.equal(valid.q, "bluetooth");
  assert.equal(valid.page, 1);
  assert.equal(valid.limit, 12);
});