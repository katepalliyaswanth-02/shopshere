const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

const {
  validateSearchPagination,
  getDefaultSearchPagination,
  createSearchPaginationWindow,
  createSearchPaginationMeta,
} = tsRequire(
  "../src/validations/searchPagination.ts",
  __filename
);

const {
  CATALOG_API_CONFIG,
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

  assert.ok(
    result.issues.some(
      (issue) => issue.field === field
    ),
    `Expected validation issue for ${field}`
  );
}

// ==========================================
// 1. DEFAULT PAGINATION
// ==========================================

test("returns configured pagination defaults", () => {
  assert.deepEqual(
    getDefaultSearchPagination(),
    {
      page: CATALOG_API_CONFIG.DEFAULT_PAGE,
      limit: CATALOG_API_CONFIG.DEFAULT_LIMIT,
    }
  );
});

// ==========================================
// 2. VALID PAGINATION
// ==========================================

test("accepts valid pagination options", () => {
  const data = expectSuccess(
    validateSearchPagination({
      page: 2,
      limit: 12,
    })
  );

  assert.deepEqual(data, {
    page: 2,
    limit: 12,
  });
});

// ==========================================
// 3. MINIMUM BOUNDARIES
// ==========================================

test("accepts minimum pagination boundaries", () => {
  expectSuccess(
    validateSearchPagination({
      page: 1,
      limit: 1,
    })
  );
});

// ==========================================
// 4. MAXIMUM BOUNDARIES
// ==========================================

test("accepts maximum pagination boundaries", () => {
  expectSuccess(
    validateSearchPagination({
      page: 10000,
      limit: 100,
    })
  );
});

// ==========================================
// 5. ZERO PAGE
// ==========================================

test("rejects page zero", () => {
  expectFailure(
    validateSearchPagination({
      page: 0,
      limit: 12,
    }),
    "page"
  );
});

// ==========================================
// 6. NEGATIVE PAGE
// ==========================================

test("rejects negative page", () => {
  expectFailure(
    validateSearchPagination({
      page: -1,
      limit: 12,
    }),
    "page"
  );
});

// ==========================================
// 7. FRACTIONAL PAGE
// ==========================================

test("rejects fractional page", () => {
  expectFailure(
    validateSearchPagination({
      page: 1.5,
      limit: 12,
    }),
    "page"
  );
});

// ==========================================
// 8. EXCESSIVE PAGE
// ==========================================

test("rejects page above maximum", () => {
  expectFailure(
    validateSearchPagination({
      page: 10001,
      limit: 12,
    }),
    "page"
  );
});

// ==========================================
// 9. ZERO LIMIT
// ==========================================

test("rejects limit zero", () => {
  expectFailure(
    validateSearchPagination({
      page: 1,
      limit: 0,
    }),
    "limit"
  );
});

// ==========================================
// 10. NEGATIVE LIMIT
// ==========================================

test("rejects negative limit", () => {
  expectFailure(
    validateSearchPagination({
      page: 1,
      limit: -12,
    }),
    "limit"
  );
});

// ==========================================
// 11. FRACTIONAL LIMIT
// ==========================================

test("rejects fractional limit", () => {
  expectFailure(
    validateSearchPagination({
      page: 1,
      limit: 12.5,
    }),
    "limit"
  );
});

// ==========================================
// 12. EXCESSIVE LIMIT
// ==========================================

test("rejects limit above maximum", () => {
  expectFailure(
    validateSearchPagination({
      page: 1,
      limit: 101,
    }),
    "limit"
  );
});

// ==========================================
// 13. NON-FINITE PAGE
// ==========================================

test("rejects non-finite page values", () => {
  for (const value of [
    NaN,
    Infinity,
    -Infinity,
  ]) {
    expectFailure(
      validateSearchPagination({
        page: value,
        limit: 12,
      }),
      "page"
    );
  }
});

// ==========================================
// 14. NON-FINITE LIMIT
// ==========================================

test("rejects non-finite limit values", () => {
  for (const value of [
    NaN,
    Infinity,
    -Infinity,
  ]) {
    expectFailure(
      validateSearchPagination({
        page: 1,
        limit: value,
      }),
      "limit"
    );
  }
});

// ==========================================
// 15. MULTIPLE INVALID VALUES
// ==========================================

test("reports invalid page and limit together", () => {
  const result = validateSearchPagination({
    page: 0,
    limit: 101,
  });

  expectFailure(result, "page");
  expectFailure(result, "limit");
});

// ==========================================
// 16. FIRST PAGE OFFSET
// ==========================================

test("calculates first page database window", () => {
  const data = expectSuccess(
    createSearchPaginationWindow({
      page: 1,
      limit: 12,
    })
  );

  assert.deepEqual(data, {
    page: 1,
    limit: 12,
    skip: 0,
    take: 12,
  });
});

// ==========================================
// 17. SECOND PAGE OFFSET
// ==========================================

test("calculates second page database window", () => {
  const data = expectSuccess(
    createSearchPaginationWindow({
      page: 2,
      limit: 12,
    })
  );

  assert.equal(data.skip, 12);
  assert.equal(data.take, 12);
});

// ==========================================
// 18. CUSTOM PAGE SIZE
// ==========================================

test("calculates custom page size offset", () => {
  const data = expectSuccess(
    createSearchPaginationWindow({
      page: 5,
      limit: 24,
    })
  );

  assert.equal(data.skip, 96);
  assert.equal(data.take, 24);
});

// ==========================================
// 19. MAXIMUM SAFE OFFSET
// ==========================================

test("calculates maximum configured offset", () => {
  const data = expectSuccess(
    createSearchPaginationWindow({
      page: 10000,
      limit: 100,
    })
  );

  assert.equal(data.skip, 999900);
  assert.equal(data.take, 100);
  assert.ok(Number.isSafeInteger(data.skip));
});

// ==========================================
// 20. INVALID DATABASE WINDOW
// ==========================================

test("rejects invalid database pagination window", () => {
  expectFailure(
    createSearchPaginationWindow({
      page: 0,
      limit: 12,
    }),
    "page"
  );
});

// ==========================================
// 21. EMPTY RESULTS
// ==========================================

test("creates metadata for zero products", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 1, limit: 12 },
      0
    )
  );

  assert.deepEqual(data, {
    page: 1,
    limit: 12,
    totalResults: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
});

// ==========================================
// 22. SINGLE PAGE
// ==========================================

test("creates metadata for single page", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 1, limit: 12 },
      6
    )
  );

  assert.equal(data.totalPages, 1);
  assert.equal(data.hasNextPage, false);
  assert.equal(data.hasPreviousPage, false);
});

// ==========================================
// 23. EXACT PAGE DIVISION
// ==========================================

test("calculates exact total pages", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 1, limit: 12 },
      60
    )
  );

  assert.equal(data.totalPages, 5);
});

// ==========================================
// 24. PARTIAL LAST PAGE
// ==========================================

test("rounds up partial final page", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 1, limit: 12 },
      50
    )
  );

  assert.equal(data.totalPages, 5);
});

// ==========================================
// 25. FIRST PAGE NAVIGATION
// ==========================================

test("creates first page navigation metadata", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 1, limit: 12 },
      60
    )
  );

  assert.equal(data.hasNextPage, true);
  assert.equal(data.hasPreviousPage, false);
});

// ==========================================
// 26. MIDDLE PAGE NAVIGATION
// ==========================================

test("creates middle page navigation metadata", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 3, limit: 12 },
      60
    )
  );

  assert.equal(data.hasNextPage, true);
  assert.equal(data.hasPreviousPage, true);
});

// ==========================================
// 27. LAST PAGE NAVIGATION
// ==========================================

test("creates last page navigation metadata", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 5, limit: 12 },
      60
    )
  );

  assert.equal(data.hasNextPage, false);
  assert.equal(data.hasPreviousPage, true);
});

// ==========================================
// 28. OUT-OF-RANGE RESULT PAGE
// ==========================================

test("preserves page beyond available results", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 4, limit: 2 },
      6
    )
  );

  assert.equal(data.page, 4);
  assert.equal(data.totalPages, 3);
  assert.equal(data.hasNextPage, false);
  assert.equal(data.hasPreviousPage, true);
});

// ==========================================
// 29. EMPTY RESULTS ON LATER PAGE
// ==========================================

test("disables navigation when total results are zero", () => {
  const data = expectSuccess(
    createSearchPaginationMeta(
      { page: 5, limit: 12 },
      0
    )
  );

  assert.equal(data.totalPages, 0);
  assert.equal(data.hasNextPage, false);
  assert.equal(data.hasPreviousPage, false);
});

// ==========================================
// 30. NEGATIVE TOTAL RESULTS
// ==========================================

test("rejects negative total results", () => {
  expectFailure(
    createSearchPaginationMeta(
      { page: 1, limit: 12 },
      -1
    ),
    "totalResults"
  );
});

// ==========================================
// 31. FRACTIONAL TOTAL RESULTS
// ==========================================

test("rejects fractional total results", () => {
  expectFailure(
    createSearchPaginationMeta(
      { page: 1, limit: 12 },
      6.5
    ),
    "totalResults"
  );
});

// ==========================================
// 32. NON-FINITE TOTAL RESULTS
// ==========================================

test("rejects non-finite total results", () => {
  for (const value of [
    NaN,
    Infinity,
    -Infinity,
  ]) {
    expectFailure(
      createSearchPaginationMeta(
        { page: 1, limit: 12 },
        value
      ),
      "totalResults"
    );
  }
});

// ==========================================
// 33. UNSAFE TOTAL RESULTS
// ==========================================

test("rejects unsafe integer total results", () => {
  expectFailure(
    createSearchPaginationMeta(
      { page: 1, limit: 12 },
      Number.MAX_SAFE_INTEGER + 1
    ),
    "totalResults"
  );
});

// ==========================================
// 34. INVALID METADATA PAGINATION
// ==========================================

test("rejects invalid pagination before metadata calculation", () => {
  expectFailure(
    createSearchPaginationMeta(
      { page: 0, limit: 12 },
      60
    ),
    "page"
  );
});

// ==========================================
// 35. SHARED VALIDATOR PARITY
// ==========================================

test("preserves shared validator failure results", () => {
  const options = {
    page: 0,
    limit: 101,
  };

  const params = new URLSearchParams({
    page: String(options.page),
    limit: String(options.limit),
  });

  const expected = parseProductQuery(params);

  assert.equal(expected.success, false);

  assert.deepEqual(
    validateSearchPagination(options),
    expected
  );
});

// ==========================================
// 36. INPUT IMMUTABILITY
// ==========================================

test("does not mutate pagination options", () => {
  const options = Object.freeze({
    page: 2,
    limit: 12,
  });

  const original = structuredClone(options);

  expectSuccess(
    validateSearchPagination(options)
  );

  expectSuccess(
    createSearchPaginationWindow(options)
  );

  expectSuccess(
    createSearchPaginationMeta(options, 60)
  );

  assert.deepEqual(options, original);
});