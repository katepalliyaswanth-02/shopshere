const test = require("node:test");
const assert = require("node:assert/strict");

const {
  loadTypeScript,
} = require("./helpers/loadTypeScript.cjs");

const {
  parseProductQuery,
  parseCatalogProductId,
} = loadTypeScript(
  "src/validations/productValidation.ts",
);

function parse(query = "") {
  return parseProductQuery(
    new URLSearchParams(query),
  );
}

function expectValid(query = "") {
  const result = parse(query);

  assert.equal(
    result.success,
    true,
    JSON.stringify(result),
  );

  return result.data;
}

function expectInvalid(query, field) {
  const result = parse(query);

  assert.equal(
    result.success,
    false,
    `Expected invalid query: ${query}`,
  );

  assert.ok(result.issues.length > 0);

  if (field) {
    assert.ok(
      result.issues.some(
        (issue) => issue.field === field,
      ),
      `Expected validation issue for ${field}`,
    );
  }
}

// ==========================================
// DEFAULT VALUES AND NORMALIZATION
// ==========================================

test("01 - Default query values have correct runtime types", () => {
  const data = expectValid();

  assert.equal(data.q, "");
  assert.equal(data.rating, 0);
  assert.equal(data.inStock, false);
  assert.equal(data.sort, "relevance");
  assert.equal(data.page, 1);
  assert.equal(data.limit, 12);

  assert.equal(typeof data.page, "number");
  assert.equal(typeof data.limit, "number");
  assert.equal(typeof data.rating, "number");
  assert.equal(typeof data.inStock, "boolean");
});

test("02 - Search query whitespace is normalized", () => {
  const data = expectValid(
    "q=%20Bluetooth%20%20Headphones%20",
  );

  assert.equal(data.q, "Bluetooth Headphones");
});

test("03 - Category filter is trimmed", () => {
  const data = expectValid(
    "category=%20Electronics%20",
  );

  assert.equal(data.category, "Electronics");
});

test("04 - Brand filter is trimmed", () => {
  const data = expectValid(
    "brand=%20SoundWave%20",
  );

  assert.equal(data.brand, "SoundWave");
});

test("05 - Empty and All filters are normalized", () => {
  const data = expectValid(
    "category=ALL&brand=all",
  );

  assert.equal(data.category, undefined);
  assert.equal(data.brand, undefined);

  const empty = expectValid("category=&brand=");

  assert.equal(empty.category, undefined);
  assert.equal(empty.brand, undefined);
});

// ==========================================
// VALID FILTERS
// ==========================================

test("06 - Valid price range is converted to numbers", () => {
  const data = expectValid(
    "minPrice=1000.50&maxPrice=2000",
  );

  assert.equal(data.minPrice, 1000.5);
  assert.equal(data.maxPrice, 2000);
});

test("07 - Zero price is accepted", () => {
  const data = expectValid(
    "minPrice=0&maxPrice=0",
  );

  assert.equal(data.minPrice, 0);
  assert.equal(data.maxPrice, 0);
});

test("08 - Valid rating is converted to a number", () => {
  const data = expectValid("rating=4.5");

  assert.equal(data.rating, 4.5);
});

test("09 - True stock filter becomes boolean true", () => {
  const data = expectValid("inStock=true");

  assert.equal(data.inStock, true);
});

test("10 - False stock filter becomes boolean false", () => {
  const data = expectValid("inStock=false");

  assert.equal(data.inStock, false);
});

test("11 - All seven sorting options are accepted", () => {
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
    const data = expectValid(`sort=${sort}`);

    assert.equal(data.sort, sort);
  }
});

test("12 - Explicit pagination is converted to integers", () => {
  const data = expectValid("page=2&limit=3");

  assert.equal(data.page, 2);
  assert.equal(data.limit, 3);
});

test("13 - Maximum allowed boundaries are accepted", () => {
  const data = expectValid(
    "page=10000&limit=100&rating=5&maxPrice=10000000",
  );

  assert.equal(data.page, 10000);
  assert.equal(data.limit, 100);
  assert.equal(data.rating, 5);
  assert.equal(data.maxPrice, 10000000);
});

// ==========================================
// INVALID FILTERS
// ==========================================

test("14 - Negative prices are rejected", () => {
  expectInvalid("minPrice=-1", "minPrice");
  expectInvalid("maxPrice=-10", "maxPrice");
});

test("15 - Excessive decimal precision is rejected", () => {
  expectInvalid("minPrice=1.234", "minPrice");
});

test("16 - Reversed price range is rejected", () => {
  expectInvalid(
    "minPrice=2000&maxPrice=1000",
    "maxPrice",
  );
});

test("17 - Prices above maximum are rejected", () => {
  expectInvalid(
    "maxPrice=10000001",
    "maxPrice",
  );
});

test("18 - Invalid rating values are rejected", () => {
  expectInvalid("rating=6", "rating");
  expectInvalid("rating=-1", "rating");
  expectInvalid("rating=abc", "rating");
});

test("19 - Invalid stock values are rejected", () => {
  expectInvalid("inStock=yes", "inStock");
  expectInvalid("inStock=1", "inStock");
  expectInvalid("inStock=TRUE", "inStock");
});

test("20 - Unsupported sorting is rejected", () => {
  expectInvalid("sort=random", "sort");
});

// ==========================================
// PAGINATION AND QUERY PROTECTION
// ==========================================

test("21 - Invalid page values are rejected", () => {
  for (const value of [
    "0", "-1", "1.5", "10001", "abc",
  ]) {
    expectInvalid(`page=${value}`, "page");
  }
});

test("22 - Invalid limit values are rejected", () => {
  for (const value of [
    "0", "-1", "1.5", "101", "abc",
  ]) {
    expectInvalid(`limit=${value}`, "limit");
  }
});

test("23 - Empty numeric parameters are rejected", () => {
  expectInvalid("page=", "page");
  expectInvalid("limit=", "limit");
  expectInvalid("rating=", "rating");
  expectInvalid("minPrice=", "minPrice");
});

test("24 - Excessively long search query is rejected", () => {
  expectInvalid(
    `q=${"a".repeat(101)}`,
    "q",
  );
});

test("25 - Excessively long filters are rejected", () => {
  expectInvalid(
    `category=${"a".repeat(121)}`,
    "category",
  );

  expectInvalid(
    `brand=${"a".repeat(121)}`,
    "brand",
  );
});

test("26 - Duplicate query parameters are rejected", () => {
  expectInvalid("page=1&page=2", "page");
  expectInvalid("q=a&q=b", "q");
});

test("27 - Unknown query parameters are rejected", () => {
  expectInvalid("unknown=value", "unknown");
});

test("28 - Scientific notation is rejected", () => {
  expectInvalid("page=1e2", "page");
  expectInvalid("minPrice=1e3", "minPrice");
});

// ==========================================
// PRODUCT ID VALIDATION
// ==========================================

test("29 - Valid product IDs become integers", () => {
  for (const value of [
    "1", "6", "2147483647",
  ]) {
    const result = parseCatalogProductId(value);

    assert.equal(result.success, true);
    assert.equal(result.data, Number(value));
  }
});

test("30 - Invalid product IDs are rejected", () => {
  for (const value of [
    "",
    "0",
    "-1",
    "1.5",
    "abc",
    "01",
    "2147483648",
    "1e2",
  ]) {
    const result = parseCatalogProductId(value);

    assert.equal(result.success, false);

    assert.ok(
      result.issues.some(
        (issue) => issue.field === "id",
      ),
    );
  }
});
