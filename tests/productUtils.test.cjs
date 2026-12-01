const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

// Load TypeScript files for testing
function loadTypeScript(filePath) {
  const source = fs.readFileSync(filePath, "utf8");

  const result = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });

  const loadedModule = { exports: {} };

  const execute = new Function(
    "module",
    "exports",
    "require",
    result.outputText
  );

  execute(
    loadedModule,
    loadedModule.exports,
    require
  );

  return loadedModule.exports;
}

// Import product data
const { products } = loadTypeScript(
  "src/data/products.ts"
);

// Import product utility functions
const {
  getCategories,
  getCategoryCount,
  filterProducts,
  sortProducts,
  getSortLabel,
} = loadTypeScript(
  "src/lib/productUtils.ts"
);

// TEST 1: Total product count
test("Catalog contains six products", () => {
  assert.equal(products.length, 6);
});

// TEST 2: Unique product IDs
test("Product IDs are unique", () => {
  const ids = products.map((product) => product.id);

  assert.equal(new Set(ids).size, ids.length);
});

// TEST 3: Category generation
test("Categories are generated correctly", () => {
  assert.deepEqual(
    getCategories(products),
    ["All", "Electronics", "Fashion", "Accessories"]
  );
});

// TEST 4: Electronics category
test("Electronics contains three products", () => {
  assert.equal(
    getCategoryCount(products, "Electronics"),
    3
  );
});

// TEST 5: Fashion category
test("Fashion contains two products", () => {
  assert.equal(
    filterProducts(products, "Fashion").length,
    2
  );
});

// TEST 6: Accessories category
test("Accessories contains one product", () => {
  assert.equal(
    filterProducts(products, "Accessories").length,
    1
  );
});

// TEST 7: Unknown category
test("Unknown category returns empty results", () => {
  assert.deepEqual(
    filterProducts(products, "Unknown"),
    []
  );
});

// TEST 8: Empty catalog
test("Empty catalog is handled safely", () => {
  assert.deepEqual(getCategories([]), ["All"]);
  assert.equal(getCategoryCount([], "All"), 0);
  assert.deepEqual(filterProducts([], "All"), []);
  assert.deepEqual(sortProducts([], "price-low"), []);
});

// TEST 9: Price low to high
test("Price sorting low to high works", () => {
  const result = sortProducts(products, "price-low");

  assert.deepEqual(
    result.map((product) => product.price),
    [699, 1299, 1799, 1999, 2499, 3499]
  );
});

// TEST 10: Price high to low
test("Price sorting high to low works", () => {
  const result = sortProducts(products, "price-high");

  assert.deepEqual(
    result.map((product) => product.price),
    [3499, 2499, 1999, 1799, 1299, 699]
  );
});

// TEST 11: Rating high to low
test("Rating sorting high to low works", () => {
  const result = sortProducts(products, "rating-high");

  assert.deepEqual(
    result.map((product) => product.rating),
    [4.6, 4.5, 4.4, 4.3, 4.2, 4.1]
  );
});

// TEST 12: Rating low to high
test("Rating sorting low to high works", () => {
  const result = sortProducts(products, "rating-low");

  assert.deepEqual(
    result.map((product) => product.rating),
    [4.1, 4.2, 4.3, 4.4, 4.5, 4.6]
  );
});

// TEST 13: Protect original product data
test("Sorting does not modify original products", () => {
  const original = JSON.stringify(products);

  sortProducts(products, "price-low");
  sortProducts(products, "rating-high");

  assert.equal(JSON.stringify(products), original);
});

// TEST 14: Equal rating tie-breaker
test("Equal ratings use product ID tie-breaker", () => {
  const sample = [
    { ...products[1], id: 2, rating: 4.5 },
    { ...products[0], id: 1, rating: 4.5 },
  ];

  const result = sortProducts(sample, "rating-high");

  assert.deepEqual(
    result.map((product) => product.id),
    [1, 2]
  );
});

// TEST 15: Combined filtering and sorting
test("Combined filtering and sorting works", () => {
  const filtered = filterProducts(
    products,
    "Electronics"
  );

  const sorted = sortProducts(
    filtered,
    "rating-high"
  );

  assert.deepEqual(
    sorted.map((product) => product.id),
    [1, 2, 5]
  );
});

// TEST 16: Sorting labels
test("Sorting labels are correct", () => {
  assert.equal(getSortLabel("default"), "Default");

  assert.equal(
    getSortLabel("price-low"),
    "Price: Low to High"
  );
});

// TEST 17: Product data validation
test("Product prices and ratings are valid", () => {
  for (const product of products) {
    assert.ok(Number.isFinite(product.price));
    assert.ok(product.price >= 0);

    assert.ok(
      product.originalPrice >= product.price
    );

    assert.ok(
      product.rating >= 0 && product.rating <= 5
    );
  }
});

// TEST 18: Default product ordering
test("Default sorting preserves original order", () => {
  const result = sortProducts(products, "default");

  assert.deepEqual(result, products);
  assert.notEqual(result, products);
});
