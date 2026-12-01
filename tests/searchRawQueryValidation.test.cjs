const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

const {
  createRawSearchParams,
  validateRawSearchQuery,
} = tsRequire(
  "../src/validations/searchRawQueryValidation.ts",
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

// ==========================================
// 1. EMPTY RECORD
// ==========================================

test("accepts empty search parameter record", () => {
  const data = expectSuccess(
    validateRawSearchQuery({})
  );

  assert.equal(data.q, "");
  assert.equal(data.page, 1);
  assert.equal(data.limit, 12);
  assert.equal(data.inStock, false);
});

// ==========================================
// 2. EMPTY URL PARAMETERS
// ==========================================

test("accepts empty URLSearchParams", () => {
  const data = expectSuccess(
    validateRawSearchQuery(
      new URLSearchParams()
    )
  );

  assert.equal(data.q, "");
  assert.equal(data.page, 1);
  assert.equal(data.limit, 12);
});

// ==========================================
// 3. VALID RECORD
// ==========================================

test("accepts valid search parameter record", () => {
  const data = expectSuccess(
    validateRawSearchQuery({
      q: "Bluetooth",
      page: "2",
      limit: "6",
    })
  );

  assert.equal(data.q, "bluetooth");
  assert.equal(data.page, 2);
  assert.equal(data.limit, 6);
});

// ==========================================
// 4. VALID URL PARAMETERS
// ==========================================

test("accepts valid URLSearchParams", () => {
  const data = expectSuccess(
    validateRawSearchQuery(
      new URLSearchParams(
        "q=Bluetooth&page=2&limit=6"
      )
    )
  );

  assert.equal(data.q, "bluetooth");
  assert.equal(data.page, 2);
  assert.equal(data.limit, 6);
});

// ==========================================
// 5. UNDEFINED VALUES
// ==========================================

test("omits undefined search parameters", () => {
  const params = createRawSearchParams({
    q: "phone",
    category: undefined,
    brand: undefined,
  });

  assert.equal(params.get("q"), "phone");
  assert.equal(params.has("category"), false);
  assert.equal(params.has("brand"), false);
});

// ==========================================
// 6. SINGLE ARRAY VALUE
// ==========================================

test("accepts a single value array", () => {
  const data = expectSuccess(
    validateRawSearchQuery({
      q: ["Bluetooth"],
    })
  );

  assert.equal(data.q, "bluetooth");
});

// ==========================================
// 7. EMPTY ARRAY
// ==========================================

test("omits empty parameter arrays", () => {
  const params = createRawSearchParams({
    category: [],
  });

  assert.equal(params.has("category"), false);
});

// ==========================================
// 8. PRESERVE DUPLICATES
// ==========================================

test("preserves repeated parameter values", () => {
  const params = createRawSearchParams({
    q: ["phone", "laptop"],
  });

  assert.deepEqual(
    params.getAll("q"),
    ["phone", "laptop"]
  );
});

// ==========================================
// 9. DUPLICATE KEYWORD
// ==========================================

test("rejects duplicate keyword parameters", () => {
  const issue = expectFailure(
    validateRawSearchQuery({
      q: ["phone", "laptop"],
    }),
    "q"
  );

  assert.equal(
    issue.message,
    "Duplicate query parameters are not allowed."
  );
});

// ==========================================
// 10. DUPLICATE PAGE
// ==========================================

test("rejects duplicate page parameters", () => {
  expectFailure(
    validateRawSearchQuery(
      new URLSearchParams("page=1&page=2")
    ),
    "page"
  );
});

// ==========================================
// 11. IDENTICAL DUPLICATES
// ==========================================

test("rejects identical duplicate values", () => {
  expectFailure(
    validateRawSearchQuery({
      page: ["1", "1"],
    }),
    "page"
  );
});

// ==========================================
// 12. MULTIPLE DUPLICATE FIELDS
// ==========================================

test("reports multiple duplicate fields", () => {
  const result = validateRawSearchQuery({
    q: ["phone", "laptop"],
    page: ["1", "2"],
  });

  expectFailure(result, "q");
  expectFailure(result, "page");
});

// ==========================================
// 13. UNKNOWN PARAMETER
// ==========================================

test("rejects unsupported query parameter", () => {
  const issue = expectFailure(
    validateRawSearchQuery({
      q: "phone",
      admin: "true",
    }),
    "admin"
  );

  assert.equal(
    issue.message,
    "Unsupported query parameter."
  );
});

// ==========================================
// 14. MULTIPLE UNKNOWN PARAMETERS
// ==========================================

test("reports multiple unsupported parameters", () => {
  const result = validateRawSearchQuery({
    admin: "true",
    debug: "true",
  });

  expectFailure(result, "admin");
  expectFailure(result, "debug");
});

// ==========================================
// 15. CASE-SENSITIVE PARAMETER NAMES
// ==========================================

test("rejects unsupported uppercase parameter names", () => {
  expectFailure(
    validateRawSearchQuery({
      PAGE: "1",
    }),
    "PAGE"
  );
});

// ==========================================
// 16. INVALID BOOLEAN
// ==========================================

test("rejects invalid stock boolean", () => {
  expectFailure(
    validateRawSearchQuery({
      inStock: "yes",
    }),
    "inStock"
  );
});

// ==========================================
// 17. INVALID PRICE
// ==========================================

test("rejects negative raw price", () => {
  expectFailure(
    validateRawSearchQuery({
      minPrice: "-100",
    }),
    "minPrice"
  );
});

// ==========================================
// 18. REVERSED PRICE RANGE
// ==========================================

test("rejects reversed raw price range", () => {
  expectFailure(
    validateRawSearchQuery({
      minPrice: "5000",
      maxPrice: "1000",
    }),
    "maxPrice"
  );
});

// ==========================================
// 19. INVALID RATING
// ==========================================

test("rejects invalid raw rating", () => {
  expectFailure(
    validateRawSearchQuery({
      rating: "6",
    }),
    "rating"
  );
});

// ==========================================
// 20. INVALID SORT
// ==========================================

test("rejects unsupported raw sorting option", () => {
  expectFailure(
    validateRawSearchQuery({
      sort: "random",
    }),
    "sort"
  );
});

// ==========================================
// 21. INVALID PAGINATION
// ==========================================

test("rejects invalid raw pagination", () => {
  expectFailure(
    validateRawSearchQuery({
      page: "0",
    }),
    "page"
  );

  expectFailure(
    validateRawSearchQuery({
      limit: "101",
    }),
    "limit"
  );
});

// ==========================================
// 22. EMPTY REQUIRED PARAMETER
// ==========================================

test("rejects explicitly empty page parameter", () => {
  expectFailure(
    validateRawSearchQuery({
      page: "",
    }),
    "page"
  );
});

// ==========================================
// 23. KEYWORD NORMALIZATION
// ==========================================

test("normalizes successfully validated keyword", () => {
  const data = expectSuccess(
    validateRawSearchQuery({
      q: "  Bluetooth   HEADPHONES  ",
    })
  );

  assert.equal(
    data.q,
    "bluetooth headphones"
  );
});

// ==========================================
// 24. SPECIAL CHARACTERS
// ==========================================

test("preserves literal special characters", () => {
  const data = expectSuccess(
    validateRawSearchQuery(
      new URLSearchParams(
        "q=USB-C%20%26%20100%25"
      )
    )
  );

  assert.equal(data.q, "usb-c & 100%");
});

// ==========================================
// 25. URL PARAMETER IMMUTABILITY
// ==========================================

test("does not mutate original URLSearchParams", () => {
  const input = new URLSearchParams(
    "q=Bluetooth&page=1"
  );

  const original = input.toString();

  const copy = createRawSearchParams(input);

  assert.notStrictEqual(copy, input);

  copy.set("page", "5");

  expectSuccess(
    validateRawSearchQuery(input)
  );

  assert.equal(input.toString(), original);
});

// ==========================================
// 26. RECORD IMMUTABILITY
// ==========================================

test("does not mutate original parameter record", () => {
  const input = Object.freeze({
    q: Object.freeze(["phone", "laptop"]),
    page: "1",
  });

  const original = structuredClone(input);

  expectFailure(
    validateRawSearchQuery(input),
    "q"
  );

  assert.deepEqual(input, original);
});

// ==========================================
// 27. SHARED VALIDATOR FAILURE PARITY
// ==========================================

test("preserves existing validator failure results", () => {
  const cases = [
    "page=0",
    "page=1&page=2",
    "rating=6",
    "admin=true",
    "inStock=yes",
    "minPrice=5000&maxPrice=1000",
  ];

  for (const query of cases) {
    const params = new URLSearchParams(query);

    const expected = parseProductQuery(params);
    const actual = validateRawSearchQuery(params);

    assert.equal(expected.success, false);
    assert.deepEqual(actual, expected);
  }
});

// ==========================================
// 28. DUPLICATE DETECTION PRECEDENCE
// ==========================================

test("preserves duplicate validation precedence", () => {
  const result = validateRawSearchQuery({
    page: ["1", "2"],
    admin: "true",
  });

  expectFailure(result, "page");

  assert.equal(
    result.issues.some(
      (issue) => issue.field === "admin"
    ),
    false
  );
});

// ==========================================
// 29. ENCODED DUPLICATE PARAMETER
// ==========================================

test("rejects duplicates after URL decoding", () => {
  expectFailure(
    validateRawSearchQuery(
      new URLSearchParams("page=1&%70age=2")
    ),
    "page"
  );
});

// ==========================================
// 30. RAW KEYWORD LENGTH
// ==========================================

test("validates raw keyword length before normalization", () => {
  expectFailure(
    validateRawSearchQuery({
      q: "a".repeat(50) + "  " + "b".repeat(50),
    }),
    "q"
  );
});