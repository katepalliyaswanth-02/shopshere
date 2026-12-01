const test = require("node:test");
const assert = require("node:assert/strict");

const {
  loadTypeScript,
} = require("./helpers/loadTypeScript.cjs");

const {
  products,
} = loadTypeScript("src/data/products.ts");

const {
  productDetails,
} = loadTypeScript("src/data/productDetails.ts");

// Test 1
test("product catalog contains products", () => {
  assert.ok(Array.isArray(products));
  assert.ok(products.length > 0);
});

// Test 2
test("product IDs are positive safe integers", () => {
  for (const product of products) {
    assert.ok(Number.isSafeInteger(product.id));
    assert.ok(product.id > 0);
  }
});

// Test 3
test("product IDs are unique", () => {
  const ids = products.map((product) => product.id);

  assert.equal(
    new Set(ids).size,
    ids.length
  );
});

// Test 4
test("every product has a details record", () => {
  for (const product of products) {
    assert.ok(
      productDetails[product.id],
      `Missing details for product ${product.id}`
    );
  }
});

// Test 5
test("every product has a non-empty description", () => {
  for (const product of products) {
    const details = productDetails[product.id];

    assert.equal(
      typeof details.description,
      "string"
    );

    assert.ok(
      details.description.trim().length > 0
    );
  }
});

// Test 6
test("product highlights contain valid text", () => {
  for (const product of products) {
    const highlights =
      productDetails[product.id].highlights;

    assert.ok(Array.isArray(highlights));
    assert.ok(highlights.length > 0);

    for (const highlight of highlights) {
      assert.equal(typeof highlight, "string");
      assert.ok(highlight.trim().length > 0);
    }
  }
});

// Test 7
test("product specifications have labels and values", () => {
  for (const product of products) {
    const specifications =
      productDetails[product.id].specifications;

    assert.ok(Array.isArray(specifications));
    assert.ok(specifications.length > 0);

    for (const specification of specifications) {
      assert.equal(
        typeof specification.label,
        "string"
      );

      assert.equal(
        typeof specification.value,
        "string"
      );

      assert.ok(specification.label.trim());
      assert.ok(specification.value.trim());
    }
  }
});

// Test 8
test("product prices are valid", () => {
  for (const product of products) {
    assert.ok(Number.isFinite(product.price));
    assert.ok(Number.isFinite(product.originalPrice));
    assert.ok(product.price >= 0);
    assert.ok(product.originalPrice >= product.price);
  }
});

// Test 9
test("product ratings are between zero and five", () => {
  for (const product of products) {
    assert.ok(Number.isFinite(product.rating));
    assert.ok(product.rating >= 0);
    assert.ok(product.rating <= 5);
  }
});

// Test 10
test("product images and stock status are valid", () => {
  for (const product of products) {
    assert.equal(typeof product.image, "string");
    assert.ok(product.image.trim().length > 0);
    assert.equal(typeof product.inStock, "boolean");
  }
});
