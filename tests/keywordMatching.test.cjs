
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { require: tsRequire } = require("tsx/cjs/api");

const {
  isExactKeywordMatch,
  isPrefixKeywordMatch,
  isPartialKeywordMatch,
  classifyKeywordMatch,
  hasKeywordMatch,
  getNameMatchBonus,
} = tsRequire(
  "../src/search/keywordMatching.ts",
  __filename,
);

const {
  SEARCH_RELEVANCE_CONFIG,
} = tsRequire(
  "../src/config/searchRelevanceConfig.ts",
  __filename,
);

const bonuses =
  SEARCH_RELEVANCE_CONFIG.MATCH_BONUSES;

// ==========================================
// 1. EXACT MATCHING
// ==========================================

test("01 - identical strings match exactly", () => {
  assert.equal(
    isExactKeywordMatch("Bluetooth", "Bluetooth"),
    true,
  );
});

test("02 - exact matching is case insensitive", () => {
  assert.equal(
    isExactKeywordMatch("SoundWave", "SOUNDWAVE"),
    true,
  );
});

test("03 - exact matching trims whitespace", () => {
  assert.equal(
    isExactKeywordMatch("  Bluetooth  ", " bluetooth "),
    true,
  );
});

test("04 - exact matching collapses internal whitespace", () => {
  assert.equal(
    isExactKeywordMatch(
      "Wireless    Bluetooth Headphones",
      "wireless bluetooth headphones",
    ),
    true,
  );
});

test("05 - different strings do not match exactly", () => {
  assert.equal(
    isExactKeywordMatch("Bluetooth", "blue"),
    false,
  );
});

// ==========================================
// 2. PREFIX MATCHING
// ==========================================

test("06 - beginning of product name matches", () => {
  assert.equal(
    isPrefixKeywordMatch(
      "Wireless Bluetooth Headphones",
      "wireless",
    ),
    true,
  );
});

test("07 - prefix matching is case insensitive", () => {
  assert.equal(
    isPrefixKeywordMatch(
      "Bluetooth Speaker",
      "BLUE",
    ),
    true,
  );
});

test("08 - multi-word prefix matches", () => {
  assert.equal(
    isPrefixKeywordMatch(
      "Wireless Bluetooth Headphones",
      " wireless   bluetooth ",
    ),
    true,
  );
});

test("09 - middle substring is not a prefix", () => {
  assert.equal(
    isPrefixKeywordMatch(
      "Wireless Bluetooth Headphones",
      "bluetooth",
    ),
    false,
  );
});

test("10 - exact match also satisfies prefix matching", () => {
  assert.equal(
    isPrefixKeywordMatch("Bluetooth", "bluetooth"),
    true,
  );
});

// ==========================================
// 3. PARTIAL MATCHING
// ==========================================

test("11 - middle substring matches", () => {
  assert.equal(
    isPartialKeywordMatch(
      "Wireless Bluetooth Headphones",
      "bluetooth",
    ),
    true,
  );
});

test("12 - substring inside a word matches", () => {
  assert.equal(
    isPartialKeywordMatch("Bluetooth", "tooth"),
    true,
  );
});

test("13 - partial matching is case insensitive", () => {
  assert.equal(
    isPartialKeywordMatch(
      "Portable Bluetooth Speaker",
      "BLUETOOTH",
    ),
    true,
  );
});

test("14 - unrelated keyword does not match", () => {
  assert.equal(
    isPartialKeywordMatch("Bluetooth", "laptop"),
    false,
  );
});

test("15 - exact and prefix matches satisfy substring matching", () => {
  assert.equal(
    isPartialKeywordMatch("Bluetooth", "bluetooth"),
    true,
  );

  assert.equal(
    isPartialKeywordMatch("Bluetooth", "blue"),
    true,
  );
});

// ==========================================
// 4. EMPTY INPUT HANDLING
// ==========================================

test("16 - empty query never matches", () => {
  const matchers = [
    isExactKeywordMatch,
    isPrefixKeywordMatch,
    isPartialKeywordMatch,
    hasKeywordMatch,
  ];

  for (const matcher of matchers) {
    assert.equal(
      matcher("Bluetooth", ""),
      false,
    );
  }

  assert.equal(
    classifyKeywordMatch("Bluetooth", ""),
    "none",
  );
});

test("17 - whitespace-only query never matches", () => {
  const matchers = [
    isExactKeywordMatch,
    isPrefixKeywordMatch,
    isPartialKeywordMatch,
    hasKeywordMatch,
  ];

  for (const matcher of matchers) {
    assert.equal(
      matcher("Bluetooth", " \t\n "),
      false,
    );
  }

  assert.equal(
    classifyKeywordMatch("Bluetooth", " \t\n "),
    "none",
  );
});

test("18 - empty or whitespace-only fields never match", () => {
  const matchers = [
    isExactKeywordMatch,
    isPrefixKeywordMatch,
    isPartialKeywordMatch,
    hasKeywordMatch,
  ];

  for (const matcher of matchers) {
    assert.equal(matcher("", "bluetooth"), false);
    assert.equal(matcher("   ", "bluetooth"), false);
    assert.equal(matcher("", ""), false);
  }

  assert.equal(
    classifyKeywordMatch("", ""),
    "none",
  );
});

// ==========================================
// 5. STRONGEST MATCH CLASSIFICATION
// ==========================================

test("19 - exact classification has highest priority", () => {
  assert.equal(
    classifyKeywordMatch("Bluetooth", "BLUETOOTH"),
    "exact",
  );
});

test("20 - prefix classification takes priority over partial", () => {
  assert.equal(
    classifyKeywordMatch("Bluetooth Speaker", "blue"),
    "prefix",
  );
});

test("21 - middle substring is classified as partial", () => {
  assert.equal(
    classifyKeywordMatch(
      "Wireless Bluetooth Headphones",
      "bluetooth",
    ),
    "partial",
  );
});

test("22 - unrelated keyword is classified as none", () => {
  assert.equal(
    classifyKeywordMatch("Bluetooth", "laptop"),
    "none",
  );
});

test("23 - general match helper recognizes every valid match type", () => {
  assert.equal(
    hasKeywordMatch("Bluetooth", "bluetooth"),
    true,
  );

  assert.equal(
    hasKeywordMatch("Bluetooth", "blue"),
    true,
  );

  assert.equal(
    hasKeywordMatch("Bluetooth", "tooth"),
    true,
  );

  assert.equal(
    hasKeywordMatch("Bluetooth", "laptop"),
    false,
  );
});

// ==========================================
// 6. LITERAL SPECIAL CHARACTERS
// ==========================================

test("24 - percentage sign is treated literally", () => {
  assert.equal(
    hasKeywordMatch("Battery charged 100%", "100%"),
    true,
  );

  assert.equal(
    hasKeywordMatch("Battery charged 100", "%"),
    false,
  );
});

test("25 - underscore is treated literally", () => {
  assert.equal(
    hasKeywordMatch("Product_A", "_"),
    true,
  );

  assert.equal(
    hasKeywordMatch("ProductA", "_"),
    false,
  );
});

test("26 - punctuation and regex characters are literal", () => {
  assert.equal(
    hasKeywordMatch("USB-C Cable", "usb-c"),
    true,
  );

  assert.equal(
    hasKeywordMatch("C++ Programming", "c++"),
    true,
  );

  assert.equal(
    hasKeywordMatch("Model (2026)", "(2026)"),
    true,
  );

  assert.equal(
    hasKeywordMatch("Version 1.2", "1.2"),
    true,
  );

  assert.equal(
    hasKeywordMatch("Version 1X2", "1.2"),
    false,
  );

  assert.equal(
    hasKeywordMatch("Bluetooth", ".*"),
    false,
  );

  assert.equal(
    hasKeywordMatch("C:\\Products", "\\"),
    true,
  );
});

// ==========================================
// 7. CONFIGURED NAME MATCH BONUSES
// ==========================================

test("27 - exact name receives only exact bonus", () => {
  const score = getNameMatchBonus(
    "Wireless Bluetooth Headphones",
    "wireless bluetooth headphones",
  );

  assert.equal(score, bonuses.EXACT_NAME);
  assert.equal(score, 100);
});

test("28 - prefix name receives only prefix bonus", () => {
  const score = getNameMatchBonus(
    "Wireless Bluetooth Headphones",
    "wireless",
  );

  assert.equal(score, bonuses.NAME_STARTS_WITH);
  assert.equal(score, 40);
});

test("29 - partial name receives only contains bonus", () => {
  const score = getNameMatchBonus(
    "Wireless Bluetooth Headphones",
    "bluetooth",
  );

  assert.equal(score, bonuses.NAME_CONTAINS);
  assert.equal(score, 25);
});

test("30 - missing or empty match receives zero bonus", () => {
  assert.equal(
    getNameMatchBonus("Bluetooth", "laptop"),
    0,
  );

  assert.equal(
    getNameMatchBonus("Bluetooth", ""),
    0,
  );

  assert.equal(
    getNameMatchBonus("Bluetooth", "   "),
    0,
  );

  assert.equal(
    getNameMatchBonus("", "bluetooth"),
    0,
  );
});
