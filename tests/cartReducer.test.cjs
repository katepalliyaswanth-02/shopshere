// ==========================================
// ShopSphere - Cart Engine Automated Tests
// ==========================================

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Project root directory.
const projectRoot = path.resolve(__dirname, "..");

// Cache loaded TypeScript modules.
const moduleCache = new Map();

// Load local TypeScript modules for testing.
function loadTypeScript(filePath) {
  const absolutePath = path.resolve(
    projectRoot,
    filePath
  );

  if (moduleCache.has(absolutePath)) {
    return moduleCache.get(absolutePath).exports;
  }

  const source = fs.readFileSync(
    absolutePath,
    "utf8"
  );

  const result = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });

  const loadedModule = {
    exports: {},
  };

  moduleCache.set(absolutePath, loadedModule);

  function localRequire(moduleName) {
    if (moduleName.startsWith("@/")) {
      const basePath = path.join(
        projectRoot,
        "src",
        moduleName.slice(2)
      );

      const candidates = [
        `${basePath}.ts`,
        `${basePath}.tsx`,
        path.join(basePath, "index.ts"),
      ];

      const resolvedPath = candidates.find(
        (candidate) => fs.existsSync(candidate)
      );

      if (!resolvedPath) {
        throw new Error(
          `Cannot resolve module: ${moduleName}`
        );
      }

      return loadTypeScript(resolvedPath);
    }

    return require(moduleName);
  }

  const execute = new Function(
    "module",
    "exports",
    "require",
    result.outputText
  );

  try {
    execute(
      loadedModule,
      loadedModule.exports,
      localRequire
    );
  } catch (error) {
    moduleCache.delete(absolutePath);
    throw error;
  }

  return loadedModule.exports;
}

// Import application modules.
const {
  cartReducer,
  initialCartState,
} = loadTypeScript("src/reducers/cartReducer.ts");

const {
  isValidProductId,
  getProductById,
  isProductAvailable,
  isValidQuantity,
  clampQuantity,
  getCartItemQuantity,
  isProductInCart,
  normalizeCartItems,
  resolveCartProducts,
  calculateCartSummary,
} = loadTypeScript("src/lib/cartUtils.ts");

const {
  products,
} = loadTypeScript("src/data/products.ts");

// Helper to create an empty state.
function emptyState() {
  return {
    items: [],
  };
}

// Helper to add a product.
function addItem(
  state,
  productId,
  quantity = 1
) {
  return cartReducer(state, {
    type: "ADD_ITEM",
    payload: {
      productId,
      quantity,
    },
  });
}

// ==========================================
// REDUCER TESTS
// ==========================================

// TEST 1
test("Initial cart state is empty", () => {
  assert.deepEqual(initialCartState, {
    items: [],
  });
});

// TEST 2
test("Add a valid product", () => {
  const result = addItem(emptyState(), 1);

  assert.deepEqual(result.items, [
    { productId: 1, quantity: 1 },
  ]);
});

// TEST 3
test("Add multiple units of a product", () => {
  const result = addItem(emptyState(), 1, 3);

  assert.equal(result.items[0].quantity, 3);
});

// TEST 4
test("Duplicate product increases quantity", () => {
  let state = addItem(emptyState(), 1, 2);

  state = addItem(state, 1, 3);

  assert.equal(state.items.length, 1);
  assert.equal(state.items[0].quantity, 5);
});

// TEST 5
test("Different products create separate items", () => {
  let state = addItem(emptyState(), 1);

  state = addItem(state, 2);

  assert.equal(state.items.length, 2);
});

// TEST 6
test("Unknown product ID is rejected", () => {
  const state = emptyState();

  assert.strictEqual(
    addItem(state, 999),
    state
  );
});

// TEST 7
test("String product ID is rejected", () => {
  const state = emptyState();

  assert.strictEqual(
    addItem(state, "1"),
    state
  );
});

// TEST 8
test("Invalid product ID formats are rejected", () => {
  const state = emptyState();

  for (const id of [0, -1, 1.5, NaN, Infinity]) {
    assert.strictEqual(
      addItem(state, id),
      state
    );
  }
});

// TEST 9
test("Zero quantity is rejected", () => {
  const state = emptyState();

  assert.strictEqual(
    addItem(state, 1, 0),
    state
  );
});

// TEST 10
test("Negative quantity is rejected", () => {
  const state = emptyState();

  assert.strictEqual(
    addItem(state, 1, -2),
    state
  );
});

// TEST 11
test("Decimal quantity is rejected", () => {
  const state = emptyState();

  assert.strictEqual(
    addItem(state, 1, 1.5),
    state
  );
});

// TEST 12
test("Requested quantity above maximum is rejected", () => {
  const state = emptyState();

  assert.strictEqual(
    addItem(state, 1, 11),
    state
  );
});

// TEST 13
test("Combined quantity is capped at 10", () => {
  let state = addItem(emptyState(), 1, 8);

  state = addItem(state, 1, 5);

  assert.equal(state.items[0].quantity, 10);
});

// TEST 14
test("Adding to maximum quantity preserves state", () => {
  const state = addItem(emptyState(), 1, 10);

  assert.strictEqual(
    addItem(state, 1),
    state
  );
});

// TEST 15
test("Remove an existing product", () => {
  const state = addItem(emptyState(), 1);

  const result = cartReducer(state, {
    type: "REMOVE_ITEM",
    payload: { productId: 1 },
  });

  assert.deepEqual(result.items, []);
});

// TEST 16
test("Removing unknown product preserves state", () => {
  const state = addItem(emptyState(), 1);

  const result = cartReducer(state, {
    type: "REMOVE_ITEM",
    payload: { productId: 999 },
  });

  assert.strictEqual(result, state);
});

// TEST 17
test("Update an existing product quantity", () => {
  const state = addItem(emptyState(), 1);

  const result = cartReducer(state, {
    type: "UPDATE_QUANTITY",
    payload: {
      productId: 1,
      quantity: 7,
    },
  });

  assert.equal(result.items[0].quantity, 7);
});

// TEST 18
test("Invalid quantity updates are rejected", () => {
  const state = addItem(emptyState(), 1);

  for (const quantity of [0, -1, 11, 2.5, NaN]) {
    const result = cartReducer(state, {
      type: "UPDATE_QUANTITY",
      payload: {
        productId: 1,
        quantity,
      },
    });

    assert.strictEqual(result, state);
  }
});

// TEST 19
test("Updating unknown product preserves state", () => {
  const state = emptyState();

  const result = cartReducer(state, {
    type: "UPDATE_QUANTITY",
    payload: {
      productId: 1,
      quantity: 5,
    },
  });

  assert.strictEqual(result, state);
});

// TEST 20
test("Increase quantity by one", () => {
  const state = addItem(emptyState(), 1, 2);

  const result = cartReducer(state, {
    type: "INCREASE_QUANTITY",
    payload: { productId: 1 },
  });

  assert.equal(result.items[0].quantity, 3);
});

// TEST 21
test("Increase cannot exceed maximum", () => {
  const state = addItem(emptyState(), 1, 10);

  const result = cartReducer(state, {
    type: "INCREASE_QUANTITY",
    payload: { productId: 1 },
  });

  assert.strictEqual(result, state);
});

// TEST 22
test("Decrease quantity by one", () => {
  const state = addItem(emptyState(), 1, 3);

  const result = cartReducer(state, {
    type: "DECREASE_QUANTITY",
    payload: { productId: 1 },
  });

  assert.equal(result.items[0].quantity, 2);
});

// TEST 23
test("Decrease cannot go below minimum", () => {
  const state = addItem(emptyState(), 1);

  const result = cartReducer(state, {
    type: "DECREASE_QUANTITY",
    payload: { productId: 1 },
  });

  assert.strictEqual(result, state);
});

// TEST 24
test("Clear cart removes all products", () => {
  let state = addItem(emptyState(), 1);

  state = addItem(state, 2);

  const result = cartReducer(state, {
    type: "CLEAR_CART",
  });

  assert.deepEqual(result.items, []);
});

// TEST 25
test("Hydrate cart merges and validates items", () => {
  const result = cartReducer(emptyState(), {
    type: "HYDRATE_CART",
    payload: {
      items: [
        { productId: 1, quantity: 2 },
        { productId: 1, quantity: 3 },
        { productId: 999, quantity: 1 },
        { productId: 2, quantity: -1 },
        { productId: 6, quantity: 2 },
      ],
    },
  });

  assert.deepEqual(result.items, [
    { productId: 1, quantity: 5 },
    { productId: 6, quantity: 2 },
  ]);
});

// TEST 26
test("Reducer does not mutate previous state", () => {
  const item = Object.freeze({
    productId: 1,
    quantity: 2,
  });

  const state = Object.freeze({
    items: Object.freeze([item]),
  });

  const result = addItem(state, 1, 3);

  assert.equal(state.items[0].quantity, 2);
  assert.equal(result.items[0].quantity, 5);

  assert.notStrictEqual(result, state);
  assert.notStrictEqual(
    result.items,
    state.items
  );
});

// TEST 27
test("Out-of-stock product is rejected", () => {
  const product = products.find(
    (product) => product.id === 1
  );

  assert.ok(product);

  const originalStock = product.inStock;

  try {
    product.inStock = false;

    const state = emptyState();

    assert.strictEqual(
      addItem(state, 1),
      state
    );
  } finally {
    product.inStock = originalStock;
  }
});

// ==========================================
// CART UTILITY TESTS
// ==========================================

// TEST 28
test("Product lookup returns correct product", () => {
  assert.equal(
    getProductById(1).name,
    "Wireless Bluetooth Headphones"
  );

  assert.equal(
    getProductById(999),
    undefined
  );
});

// TEST 29
test("Product ID validation works", () => {
  assert.equal(isValidProductId(1), true);
  assert.equal(isValidProductId("1"), false);
  assert.equal(isValidProductId(-1), false);
});

// TEST 30
test("Product availability validation works", () => {
  assert.equal(isProductAvailable(1), true);
  assert.equal(isProductAvailable(999), false);
});

// TEST 31
test("Quantity validation handles invalid values", () => {
  assert.equal(isValidQuantity(1), true);
  assert.equal(isValidQuantity(10), true);

  for (const value of [
    0,
    -1,
    11,
    1.5,
    "2",
    NaN,
    Infinity,
    null,
    undefined,
  ]) {
    assert.equal(
      isValidQuantity(value),
      false
    );
  }
});

// TEST 32
test("Quantity clamping respects boundaries", () => {
  assert.equal(clampQuantity(0), 1);
  assert.equal(clampQuantity(5), 5);
  assert.equal(clampQuantity(15), 10);

  assert.throws(
    () => clampQuantity(NaN),
    RangeError
  );
});

// TEST 33
test("Cart item quantity lookup works", () => {
  const items = [
    { productId: 1, quantity: 3 },
  ];

  assert.equal(
    getCartItemQuantity(items, 1),
    3
  );

  assert.equal(
    getCartItemQuantity(items, 999),
    0
  );
});

// TEST 34
test("Product membership check works", () => {
  const items = [
    { productId: 1, quantity: 2 },
  ];

  assert.equal(
    isProductInCart(items, 1),
    true
  );

  assert.equal(
    isProductInCart(items, 2),
    false
  );
});

// TEST 35
test("Malformed cart data is handled safely", () => {
  assert.deepEqual(
    normalizeCartItems(null),
    []
  );

  assert.deepEqual(
    normalizeCartItems({}),
    []
  );

  assert.deepEqual(
    normalizeCartItems([
      null,
      "invalid",
      {},
      { productId: 1, quantity: "2" },
    ]),
    []
  );
});

// TEST 36
test("Normalization caps duplicate quantities", () => {
  const result = normalizeCartItems([
    { productId: 1, quantity: 8 },
    { productId: 1, quantity: 7 },
  ]);

  assert.deepEqual(result, [
    { productId: 1, quantity: 10 },
  ]);
});

// TEST 37
test("Resolved product contains correct line totals", () => {
  const result = resolveCartProducts([
    { productId: 1, quantity: 2 },
  ]);

  assert.equal(result.length, 1);
  assert.equal(result[0].quantity, 2);
  assert.equal(result[0].lineTotal, 4998);
  assert.equal(result[0].lineOriginalTotal, 7998);
  assert.equal(result[0].lineSavings, 3000);
});

// TEST 38
test("Empty cart summary contains zero values", () => {
  assert.deepEqual(
    calculateCartSummary([]),
    {
      uniqueItemCount: 0,
      totalItems: 0,
      subtotal: 0,
      originalTotal: 0,
      totalSavings: 0,
    }
  );
});

// TEST 39
test("Multiple product cart summary is correct", () => {
  const resolved = resolveCartProducts([
    { productId: 1, quantity: 2 },
    { productId: 6, quantity: 3 },
  ]);

  assert.deepEqual(
    calculateCartSummary(resolved),
    {
      uniqueItemCount: 2,
      totalItems: 5,
      subtotal: 7095,
      originalTotal: 11895,
      totalSavings: 4800,
    }
  );
});

// TEST 40
test("Resolving products does not mutate cart items", () => {
  const items = Object.freeze([
    Object.freeze({
      productId: 1,
      quantity: 2,
    }),
  ]);

  const result = resolveCartProducts(items);

  assert.equal(result[0].quantity, 2);

  assert.deepEqual(items, [
    { productId: 1, quantity: 2 },
  ]);
});
