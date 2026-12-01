const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// --------------------------------------------------
// 1. TypeScript module loader
// --------------------------------------------------

const projectRoot = path.resolve(__dirname, "..");

const moduleCache = new Map();

function resolveSourceFile(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    `${basePath}.js`,
    path.join(basePath, "index.ts"),
    path.join(basePath, "index.tsx"),
  ];

  for (const candidate of candidates) {
    if (
      fs.existsSync(candidate) &&
      fs.statSync(candidate).isFile()
    ) {
      return candidate;
    }
  }

  throw new Error(
    `Unable to resolve source file: ${basePath}`
  );
}

function loadTypeScriptModule(filePath) {
  const resolvedPath = resolveSourceFile(filePath);

  if (moduleCache.has(resolvedPath)) {
    return moduleCache.get(resolvedPath).exports;
  }

  const source = fs.readFileSync(
    resolvedPath,
    "utf8"
  );

  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: resolvedPath,
  });

  const moduleObject = {
    exports: {},
  };

  moduleCache.set(
    resolvedPath,
    moduleObject
  );

  function localRequire(importPath) {
    // Resolve the project's @/ path alias.
    if (importPath.startsWith("@/")) {
      return loadTypeScriptModule(
        path.join(
          projectRoot,
          "src",
          importPath.slice(2)
        )
      );
    }

    // Resolve relative source imports.
    if (importPath.startsWith(".")) {
      return loadTypeScriptModule(
        path.resolve(
          path.dirname(resolvedPath),
          importPath
        )
      );
    }

    // Resolve standard Node.js modules
    // and installed packages.
    return require(importPath);
  }

  const executeModule = new Function(
    "require",
    "module",
    "exports",
    "__filename",
    "__dirname",
    transpiled.outputText
  );

  try {
    executeModule(
      localRequire,
      moduleObject,
      moduleObject.exports,
      resolvedPath,
      path.dirname(resolvedPath)
    );
  } catch (error) {
    moduleCache.delete(resolvedPath);
    throw error;
  }

  return moduleObject.exports;
}

// --------------------------------------------------
// 2. Import existing cart utilities
// --------------------------------------------------

const {
  parseCartStorage,
  serializeCartStorage,
  loadCart,
  saveCart,
} = loadTypeScriptModule(
  path.join(
    projectRoot,
    "src",
    "lib",
    "cartStorage.ts"
  )
);

const { CART_CONFIG } = loadTypeScriptModule(
  path.join(
    projectRoot,
    "src",
    "config",
    "cart.ts"
  )
);

// --------------------------------------------------
// 3. Test helper
// --------------------------------------------------

function createStorageData(items) {
  return JSON.stringify({
    version: CART_CONFIG.STORAGE_VERSION,
    items,
  });
}

// --------------------------------------------------
// TEST 1: Missing storage
// --------------------------------------------------

test("Missing storage returns an empty cart", () => {
  assert.deepEqual(
    parseCartStorage(null),
    []
  );
});

// --------------------------------------------------
// TEST 2: Empty storage
// --------------------------------------------------

test("Empty storage string returns an empty cart", () => {
  assert.deepEqual(
    parseCartStorage(""),
    []
  );
});

// --------------------------------------------------
// TEST 3: Corrupted JSON
// --------------------------------------------------

test("Malformed JSON returns an empty cart safely", () => {
  assert.deepEqual(
    parseCartStorage("{invalid json"),
    []
  );
});

// --------------------------------------------------
// TEST 4: Invalid storage object
// --------------------------------------------------

test("Invalid storage object formats are rejected", () => {
  const invalidValues = [
    "null",
    "123",
    "[]",
    '"hello"',
    "{}",
  ];

  for (const value of invalidValues) {
    assert.deepEqual(
      parseCartStorage(value),
      [],
      `Expected invalid value to be rejected: ${value}`
    );
  }
});

// --------------------------------------------------
// TEST 5: Unsupported storage version
// --------------------------------------------------

test("Unsupported storage version is rejected", () => {
  const raw = JSON.stringify({
    version: 999,
    items: [
      {
        productId: 1,
        quantity: 2,
      },
    ],
  });

  assert.deepEqual(
    parseCartStorage(raw),
    []
  );
});

// --------------------------------------------------
// TEST 6: Invalid items property
// --------------------------------------------------

test("Non-array items property is rejected", () => {
  const invalidItems = [
    null,
    {},
    "invalid",
    123,
  ];

  for (const items of invalidItems) {
    const raw = JSON.stringify({
      version: CART_CONFIG.STORAGE_VERSION,
      items,
    });

    assert.deepEqual(
      parseCartStorage(raw),
      []
    );
  }
});

// --------------------------------------------------
// TEST 7: Valid saved cart
// --------------------------------------------------

test("Valid saved cart products are restored", () => {
  const items = [
    {
      productId: 1,
      quantity: 2,
    },
    {
      productId: 6,
      quantity: 3,
    },
  ];

  const raw = createStorageData(items);

  assert.deepEqual(
    parseCartStorage(raw),
    items
  );
});

// --------------------------------------------------
// TEST 8: Invalid product entries
// --------------------------------------------------

test("Invalid product IDs and quantities are removed", () => {
  const raw = createStorageData([
    {
      productId: 1,
      quantity: 2,
    },
    {
      productId: 999999,
      quantity: 1,
    },
    {
      productId: 2,
      quantity: -1,
    },
    {
      productId: 3,
      quantity: 1.5,
    },
    {
      productId: 4,
      quantity: 0,
    },
    {
      productId: 5,
      quantity: CART_CONFIG.MAX_QUANTITY + 1,
    },
    {
      productId: "1",
      quantity: 2,
    },
    null,
  ]);

  assert.deepEqual(
    parseCartStorage(raw),
    [
      {
        productId: 1,
        quantity: 2,
      },
    ]
  );
});

// --------------------------------------------------
// TEST 9: Duplicate product normalization
// --------------------------------------------------

test("Duplicate products are merged and capped at maximum quantity", () => {
  const raw = createStorageData([
    {
      productId: 1,
      quantity: 7,
    },
    {
      productId: 1,
      quantity: 6,
    },
  ]);

  assert.deepEqual(
    parseCartStorage(raw),
    [
      {
        productId: 1,
        quantity: CART_CONFIG.MAX_QUANTITY,
      },
    ]
  );
});

// --------------------------------------------------
// TEST 10: Storage serialization
// --------------------------------------------------

test("Serialization produces valid versioned cart data", () => {
  const items = [
    {
      productId: 1,
      quantity: 2,
    },
    {
      productId: 6,
      quantity: 3,
    },
  ];

  const raw = serializeCartStorage(items);

  assert.equal(
    typeof raw,
    "string"
  );

  assert.deepEqual(
    JSON.parse(raw),
    {
      version: CART_CONFIG.STORAGE_VERSION,
      items,
    }
  );

  // Also verify normalization during serialization.
  const normalized = JSON.parse(
    serializeCartStorage([
      {
        productId: 1,
        quantity: 7,
      },
      {
        productId: 1,
        quantity: 6,
      },
      {
        productId: 999999,
        quantity: 1,
      },
    ])
  );

  assert.deepEqual(
    normalized.items,
    [
      {
        productId: 1,
        quantity: CART_CONFIG.MAX_QUANTITY,
      },
    ]
  );
});

// --------------------------------------------------
// TEST 11: Serialization and parsing round trip
// --------------------------------------------------

test("Cart serialization and parsing preserve valid data", () => {
  const items = [
    {
      productId: 1,
      quantity: 4,
    },
    {
      productId: 2,
      quantity: 1,
    },
    {
      productId: 6,
      quantity: 3,
    },
  ];

  const serialized = serializeCartStorage(items);

  const restored = parseCartStorage(serialized);

  assert.deepEqual(
    restored,
    items
  );

  // Verify that an empty cart is also preserved.
  assert.deepEqual(
    parseCartStorage(
      serializeCartStorage([])
    ),
    []
  );
});

// --------------------------------------------------
// TEST 12: Server-side execution safety
// --------------------------------------------------

test("Storage utilities are safe without a browser window", () => {
  assert.equal(
    typeof window,
    "undefined"
  );

  assert.deepEqual(
    loadCart(),
    []
  );

  assert.equal(
    saveCart([
      {
        productId: 1,
        quantity: 1,
      },
    ]),
    false
  );
});