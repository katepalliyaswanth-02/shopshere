const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

const {
  convertSearchOptionsToQuery,
} = tsRequire(
  "../src/validations/searchQueryConversion.ts",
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

// 1. Default query
test("converts default search options", () => {
  const result = convertSearchOptionsToQuery(createOptions());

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
test("normalizes frontend search keyword", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      query: "  Bluetooth   HEADPHONES  ",
    })
  );

  assert.equal(result.q, "bluetooth headphones");
});

// 3. Category
test("preserves selected category", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({ category: "Electronics" })
  );

  assert.equal(result.category, "Electronics");
});

// 4. Brand
test("preserves selected brand", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({ brand: "SoundWave" })
  );

  assert.equal(result.brand, "SoundWave");
});

// 5. All filters
test("omits All category and brand", () => {
  const result = convertSearchOptionsToQuery(createOptions());

  assert.equal(Object.hasOwn(result, "category"), false);
  assert.equal(Object.hasOwn(result, "brand"), false);
});

// 6. Mixed-case All
test("omits mixed-case All selections", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      category: " ALL ",
      brand: "aLl",
    })
  );

  assert.equal(Object.hasOwn(result, "category"), false);
  assert.equal(Object.hasOwn(result, "brand"), false);
});

// 7. Empty filters
test("omits empty category and brand", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      category: "",
      brand: "   ",
    })
  );

  assert.equal(Object.hasOwn(result, "category"), false);
  assert.equal(Object.hasOwn(result, "brand"), false);
});

// 8. Filter whitespace
test("trims category and brand whitespace", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      category: " Electronics ",
      brand: " SoundWave ",
    })
  );

  assert.equal(result.category, "Electronics");
  assert.equal(result.brand, "SoundWave");
});

// 9. Minimum price
test("preserves minimum price", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({ minPrice: 1000 })
  );

  assert.equal(result.minPrice, 1000);
});

// 10. Maximum price
test("preserves maximum price", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({ maxPrice: 3000 })
  );

  assert.equal(result.maxPrice, 3000);
});

// 11. Null prices
test("omits null prices", () => {
  const result = convertSearchOptionsToQuery(createOptions());

  assert.equal(Object.hasOwn(result, "minPrice"), false);
  assert.equal(Object.hasOwn(result, "maxPrice"), false);
});

// 12. Zero prices
test("preserves zero price filters", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      minPrice: 0,
      maxPrice: 0,
    })
  );

  assert.equal(result.minPrice, 0);
  assert.equal(result.maxPrice, 0);
});

// 13. Rating
test("maps minimum rating to catalog rating", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({ minRating: 4.5 })
  );

  assert.equal(result.rating, 4.5);
});

// 14. Stock
test("maps in-stock-only selection", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({ inStockOnly: true })
  );

  assert.equal(result.inStock, true);
});

// 15. Sorting
test("preserves supported sorting options", () => {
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
    const result = convertSearchOptionsToQuery(
      createOptions({ sort })
    );

    assert.equal(result.sort, sort);
  }
});

// 16. Pagination
test("preserves page and limit", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      page: 3,
      limit: 24,
    })
  );

  assert.equal(result.page, 3);
  assert.equal(result.limit, 24);
});

// 17. Combined conversion
test("converts combined search options", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      query: " Bluetooth ",
      category: "Electronics",
      brand: "SoundWave",
      minPrice: 1000,
      maxPrice: 3000,
      minRating: 4,
      inStockOnly: true,
      sort: "price-low",
      page: 2,
      limit: 6,
    })
  );

  assert.deepEqual(result, {
    q: "bluetooth",
    category: "Electronics",
    brand: "SoundWave",
    minPrice: 1000,
    maxPrice: 3000,
    rating: 4,
    inStock: true,
    sort: "price-low",
    page: 2,
    limit: 6,
  });
});

// 18. Input immutability
test("does not mutate frontend options", () => {
  const options = createOptions({
    query: " Bluetooth ",
    category: " Electronics ",
  });

  const original = structuredClone(options);

  Object.freeze(options);

  convertSearchOptionsToQuery(options);

  assert.deepEqual(options, original);
});

// 19. Invalid price range
test("preserves invalid price range for validation", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      minPrice: 3000,
      maxPrice: 1000,
    })
  );

  assert.equal(result.minPrice, 3000);
  assert.equal(result.maxPrice, 1000);
});

// 20. Invalid pagination
test("preserves invalid pagination for validation", () => {
  const result = convertSearchOptionsToQuery(
    createOptions({
      page: 0,
      limit: 101,
    })
  );

  assert.equal(result.page, 0);
  assert.equal(result.limit, 101);
});
