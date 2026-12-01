
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

const {
  tokenizeSearchQuery,
  getTokenMatchingFields,
  matchesSearchToken,
  analyzeSearchTokenMatches,
  matchesAllSearchTokens,
} = tsRequire(
  "../src/search/tokenMatching.ts",
  __filename,
);

// ==========================================
// TEST FIXTURE
// ==========================================

function createFields(overrides = {}) {
  return {
    name: "Wireless Bluetooth Headphones",
    sku: "SS-000001",
    brand: "SoundWave",
    category: "Electronics",

    description:
      "Enjoy Bluetooth audio and everyday listening.",

    highlights: [
      "Bluetooth connectivity",
      "Long battery life",
    ],

    specifications: [
      "Battery: 30 hours",
      "Color: Black",
    ],

    ...overrides,
  };
}

// ==========================================
// 1. TOKEN EXTRACTION
// ==========================================

test("01 - empty query returns no tokens", () => {
  assert.deepEqual(
    tokenizeSearchQuery(""),
    [],
  );
});

test("02 - whitespace-only query returns no tokens", () => {
  assert.deepEqual(
    tokenizeSearchQuery(" \t\n "),
    [],
  );
});

test("03 - single keyword produces one token", () => {
  assert.deepEqual(
    tokenizeSearchQuery("bluetooth"),
    ["bluetooth"],
  );
});

test("04 - multiple keywords are separated", () => {
  assert.deepEqual(
    tokenizeSearchQuery(
      "wireless bluetooth headphones",
    ),
    ["wireless", "bluetooth", "headphones"],
  );
});

test("05 - uppercase keywords are normalized", () => {
  assert.deepEqual(
    tokenizeSearchQuery("BLUETOOTH HEADPHONES"),
    ["bluetooth", "headphones"],
  );
});

test("06 - surrounding whitespace is removed", () => {
  assert.deepEqual(
    tokenizeSearchQuery("  bluetooth  "),
    ["bluetooth"],
  );
});

test("07 - repeated internal whitespace is collapsed", () => {
  assert.deepEqual(
    tokenizeSearchQuery(
      "wireless    bluetooth    headphones",
    ),
    ["wireless", "bluetooth", "headphones"],
  );
});

test("08 - tabs and newlines separate tokens", () => {
  assert.deepEqual(
    tokenizeSearchQuery(
      "wireless\tbluetooth\nheadphones",
    ),
    ["wireless", "bluetooth", "headphones"],
  );
});

test("09 - duplicate tokens are removed", () => {
  assert.deepEqual(
    tokenizeSearchQuery(
      "bluetooth bluetooth bluetooth",
    ),
    ["bluetooth"],
  );
});

test("10 - mixed-case duplicate tokens are removed", () => {
  assert.deepEqual(
    tokenizeSearchQuery(
      "Bluetooth BLUETOOTH bluetooth",
    ),
    ["bluetooth"],
  );
});

test("11 - first occurrence token order is preserved", () => {
  assert.deepEqual(
    tokenizeSearchQuery(
      "headphones bluetooth headphones wireless",
    ),
    ["headphones", "bluetooth", "wireless"],
  );
});

test("12 - punctuation and SKU characters are preserved", () => {
  assert.deepEqual(
    tokenizeSearchQuery(
      "USB-C SS-000001 100% C++ Product_A",
    ),
    [
      "usb-c",
      "ss-000001",
      "100%",
      "c++",
      "product_a",
    ],
  );
});

// ==========================================
// 2. INDIVIDUAL FIELD MATCHING
// ==========================================

test("13 - token matches product name", () => {
  assert.deepEqual(
    getTokenMatchingFields(
      createFields(),
      "headphones",
    ),
    ["name"],
  );
});

test("14 - token matches SKU", () => {
  assert.deepEqual(
    getTokenMatchingFields(
      createFields(),
      "SS-000001",
    ),
    ["sku"],
  );
});

test("15 - token matches brand", () => {
  assert.deepEqual(
    getTokenMatchingFields(
      createFields(),
      "soundwave",
    ),
    ["brand"],
  );
});

test("16 - token matches category", () => {
  assert.deepEqual(
    getTokenMatchingFields(
      createFields(),
      "electronics",
    ),
    ["category"],
  );
});

test("17 - token matches description", () => {
  assert.deepEqual(
    getTokenMatchingFields(
      createFields(),
      "everyday",
    ),
    ["description"],
  );
});

test("18 - token matches highlights", () => {
  assert.deepEqual(
    getTokenMatchingFields(
      createFields(),
      "connectivity",
    ),
    ["highlights"],
  );
});

test("19 - token matches specifications", () => {
  assert.deepEqual(
    getTokenMatchingFields(
      createFields(),
      "black",
    ),
    ["specifications"],
  );
});

test("20 - token can match multiple fields", () => {
  assert.deepEqual(
    getTokenMatchingFields(
      createFields(),
      "bluetooth",
    ),
    [
      "name",
      "description",
      "highlights",
    ],
  );
});

test("21 - matching fields follow configured field order", () => {
  const fields = {
    description: "Bluetooth audio",
    category: "Bluetooth devices",
    brand: "Bluetooth brand",
    name: "Bluetooth headphones",
  };

  assert.deepEqual(
    getTokenMatchingFields(
      fields,
      "bluetooth",
    ),
    [
      "name",
      "brand",
      "category",
      "description",
    ],
  );
});

test("22 - repeated array matches count as one field", () => {
  const fields = {
    highlights: [
      "Bluetooth connectivity",
      "Bluetooth audio",
      "Bluetooth support",
    ],
  };

  assert.deepEqual(
    getTokenMatchingFields(
      fields,
      "bluetooth",
    ),
    ["highlights"],
  );
});

test("23 - missing and empty fields are safely ignored", () => {
  const fields = {
    name: "",
    brand: "   ",
    highlights: [],
    specifications: ["", " "],
  };

  assert.deepEqual(
    getTokenMatchingFields(
      fields,
      "bluetooth",
    ),
    [],
  );
});

test("24 - unknown fields are not searchable", () => {
  const fields = {
    name: "Headphones",
    internalNotes: "Secret keyword",
    image: "bluetooth.jpg",
  };

  assert.deepEqual(
    getTokenMatchingFields(fields, "secret"),
    [],
  );

  assert.deepEqual(
    getTokenMatchingFields(fields, "bluetooth"),
    [],
  );
});

// ==========================================
// 3. SINGLE TOKEN ELIGIBILITY
// ==========================================

test("25 - matching token returns true", () => {
  assert.equal(
    matchesSearchToken(
      createFields(),
      "bluetooth",
    ),
    true,
  );
});

test("26 - missing token returns false", () => {
  assert.equal(
    matchesSearchToken(
      createFields(),
      "laptop",
    ),
    false,
  );
});

test("27 - empty token never matches a field", () => {
  assert.equal(
    matchesSearchToken(createFields(), ""),
    false,
  );

  assert.equal(
    matchesSearchToken(createFields(), " \t "),
    false,
  );

  assert.deepEqual(
    getTokenMatchingFields(createFields(), ""),
    [],
  );
});

test("28 - partial tokens match literally", () => {
  assert.equal(
    matchesSearchToken(
      createFields(),
      "tooth",
    ),
    true,
  );

  assert.equal(
    matchesSearchToken(
      { name: "100% Cotton" },
      "100%",
    ),
    true,
  );

  assert.equal(
    matchesSearchToken(
      { name: "Bluetooth" },
      ".*",
    ),
    false,
  );
});

// ==========================================
// 4. MULTI-TOKEN ELIGIBILITY
// ==========================================

test("29 - all tokens match within one field", () => {
  assert.equal(
    matchesAllSearchTokens(
      createFields(),
      "wireless bluetooth headphones",
    ),
    true,
  );
});

test("30 - tokens match across different fields", () => {
  assert.equal(
    matchesAllSearchTokens(
      createFields(),
      "soundwave headphones electronics",
    ),
    true,
  );
});

test("31 - one missing token makes product ineligible", () => {
  assert.equal(
    matchesAllSearchTokens(
      createFields(),
      "bluetooth laptop",
    ),
    false,
  );
});

test("32 - all missing tokens make product ineligible", () => {
  assert.equal(
    matchesAllSearchTokens(
      createFields(),
      "laptop television",
    ),
    false,
  );
});

test("33 - token order does not affect eligibility", () => {
  const fields = createFields();

  assert.equal(
    matchesAllSearchTokens(
      fields,
      "wireless bluetooth headphones",
    ),
    true,
  );

  assert.equal(
    matchesAllSearchTokens(
      fields,
      "headphones bluetooth wireless",
    ),
    true,
  );
});

test("34 - duplicate tokens do not affect eligibility", () => {
  const fields = createFields();

  assert.equal(
    matchesAllSearchTokens(
      fields,
      "bluetooth BLUETOOTH bluetooth",
    ),
    true,
  );

  assert.equal(
    matchesAllSearchTokens(
      fields,
      "laptop laptop",
    ),
    false,
  );
});

test("35 - empty query permits keyword eligibility", () => {
  assert.equal(
    matchesAllSearchTokens(
      createFields(),
      "",
    ),
    true,
  );

  assert.equal(
    matchesAllSearchTokens({}, " \t\n "),
    true,
  );
});

test("36 - nonempty query cannot match empty fields", () => {
  assert.equal(
    matchesAllSearchTokens(
      {},
      "bluetooth",
    ),
    false,
  );
});

// ==========================================
// 5. STRUCTURED MATCH ANALYSIS
// ==========================================

test("37 - complete successful match analysis is correct", () => {
  const result = analyzeSearchTokenMatches(
    createFields(),
    "  SoundWave HEADPHONES  ",
  );

  assert.deepEqual(result, {
    normalizedQuery: "soundwave headphones",

    tokens: [
      "soundwave",
      "headphones",
    ],

    matchedTokens: [
      "soundwave",
      "headphones",
    ],

    unmatchedTokens: [],

    details: [
      {
        token: "soundwave",
        matched: true,
        matchedFields: ["brand"],
      },
      {
        token: "headphones",
        matched: true,
        matchedFields: ["name"],
      },
    ],

    eligible: true,
  });
});

test("38 - failed analysis identifies unmatched tokens", () => {
  const result = analyzeSearchTokenMatches(
    createFields(),
    "bluetooth laptop bluetooth",
  );

  assert.deepEqual(result.tokens, [
    "bluetooth",
    "laptop",
  ]);

  assert.deepEqual(result.matchedTokens, [
    "bluetooth",
  ]);

  assert.deepEqual(result.unmatchedTokens, [
    "laptop",
  ]);

  assert.deepEqual(result.details, [
    {
      token: "bluetooth",
      matched: true,
      matchedFields: [
        "name",
        "description",
        "highlights",
      ],
    },
    {
      token: "laptop",
      matched: false,
      matchedFields: [],
    },
  ]);

  assert.equal(result.eligible, false);
});

test("39 - empty query analysis is eligible with no matches", () => {
  assert.deepEqual(
    analyzeSearchTokenMatches(
      createFields(),
      " \t\n ",
    ),
    {
      normalizedQuery: "",
      tokens: [],
      matchedTokens: [],
      unmatchedTokens: [],
      details: [],
      eligible: true,
    },
  );
});

test("40 - analysis preserves input and agrees with eligibility helper", () => {
  const fields = Object.freeze({
    ...createFields(),

    highlights: Object.freeze([
      "Bluetooth connectivity",
      "Long battery life",
    ]),

    specifications: Object.freeze([
      "Battery: 30 hours",
      "Color: Black",
    ]),
  });

  const before = JSON.stringify(fields);

  const queries = [
    "",
    "bluetooth",
    "headphones bluetooth",
    "soundwave electronics",
    "bluetooth laptop",
    "SS-000001",
    "black battery",
    "bluetooth bluetooth",
    "100%",
  ];

  for (const query of queries) {
    const result =
      analyzeSearchTokenMatches(
        fields,
        query,
      );

    assert.equal(
      result.eligible,
      matchesAllSearchTokens(fields, query),
    );

    assert.equal(
      result.matchedTokens.length +
        result.unmatchedTokens.length,
      result.tokens.length,
    );
  }

  assert.equal(
    JSON.stringify(fields),
    before,
  );
});
