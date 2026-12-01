const test = require("node:test");
const assert = require("node:assert/strict");

const { loadTypeScript } = require("./helpers/loadTypeScript.cjs");

const {
  buildProductMetadata,
  buildProductNotFoundMetadata,
} = loadTypeScript("src/lib/productMetadata.ts");

const product = {
  id: 1,
  name: "Wireless Bluetooth Headphones",
  brand: "SoundWave",
  category: "Electronics",
  description: "Premium wireless headphones with clear sound.",
};

test("generates a dynamic product title", () => {
  const metadata = buildProductMetadata(product);

  assert.equal(
    metadata.title.absolute,
    "Wireless Bluetooth Headphones | ShopSphere"
  );
});

test("uses the product description", () => {
  const metadata = buildProductMetadata(product);

  assert.equal(metadata.description, product.description);
});

test("generates a fallback description", () => {
  const metadata = buildProductMetadata({
    ...product,
    description: "",
  });

  assert.equal(
    metadata.description,
    "Discover Wireless Bluetooth Headphones by SoundWave on ShopSphere."
  );
});

test("normalizes unnecessary whitespace", () => {
  const metadata = buildProductMetadata({
    ...product,
    description: "  Premium   wireless\nheadphones.  ",
  });

  assert.equal(
    metadata.description,
    "Premium wireless headphones."
  );
});

test("limits long descriptions to 160 characters", () => {
  const metadata = buildProductMetadata({
    ...product,
    description: "A".repeat(300),
  });

  assert.equal(metadata.description.length, 160);
  assert.ok(metadata.description.endsWith("..."));
});

test("generates Open Graph metadata", () => {
  const metadata = buildProductMetadata(product);

  assert.equal(metadata.openGraph.title, metadata.title.absolute);
  assert.equal(metadata.openGraph.description, metadata.description);
  assert.equal(metadata.openGraph.type, "website");
});

test("generates Twitter metadata", () => {
  const metadata = buildProductMetadata(product);

  assert.equal(metadata.twitter.card, "summary");
  assert.equal(metadata.twitter.title, metadata.title.absolute);
  assert.equal(metadata.twitter.description, metadata.description);
});

test("allows valid product pages to be indexed", () => {
  const metadata = buildProductMetadata(product);

  assert.equal(metadata.robots.index, true);
  assert.equal(metadata.robots.follow, true);
});

test("generates a product not found title", () => {
  const metadata = buildProductNotFoundMetadata();

  assert.equal(
    metadata.title.absolute,
    "Product Not Found | ShopSphere"
  );
});

test("prevents missing product pages from being indexed", () => {
  const metadata = buildProductNotFoundMetadata();

  assert.equal(metadata.robots.index, false);
  assert.equal(metadata.robots.follow, true);
});
