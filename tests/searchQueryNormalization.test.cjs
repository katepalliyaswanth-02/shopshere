const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const sourcePath = path.resolve(
  __dirname,
  "../src/validations/searchQueryNormalization.ts"
);

const source = fs.readFileSync(sourcePath, "utf8");

const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
});

const loadedModule = { exports: {} };

new Function(
  "module",
  "exports",
  compiled.outputText
)(loadedModule, loadedModule.exports);

const {
  normalizeSearchKeyword,
} = loadedModule.exports;

// 1. Empty keyword
test("preserves empty keyword", () => {
  assert.equal(normalizeSearchKeyword(""), "");
});

// 2. Whitespace-only keyword
test("normalizes whitespace-only keyword", () => {
  assert.equal(normalizeSearchKeyword("   "), "");
});

// 3. Uppercase keyword
test("converts uppercase keyword to lowercase", () => {
  assert.equal(
    normalizeSearchKeyword("BLUETOOTH"),
    "bluetooth"
  );
});

// 4. Mixed-case keyword
test("normalizes mixed-case keyword", () => {
  assert.equal(
    normalizeSearchKeyword("BlueTooth"),
    "bluetooth"
  );
});

// 5. Leading and trailing spaces
test("removes leading and trailing spaces", () => {
  assert.equal(
    normalizeSearchKeyword("  headphones  "),
    "headphones"
  );
});

// 6. Repeated internal spaces
test("collapses repeated internal spaces", () => {
  assert.equal(
    normalizeSearchKeyword("Bluetooth    Headphones"),
    "bluetooth headphones"
  );
});

// 7. Tabs and newlines
test("normalizes tabs and newlines", () => {
  assert.equal(
    normalizeSearchKeyword("Bluetooth\t\nSpeaker"),
    "bluetooth speaker"
  );
});

// 8. Special characters
test("preserves meaningful special characters", () => {
  assert.equal(
    normalizeSearchKeyword("  USB-C  100%  "),
    "usb-c 100%"
  );
});