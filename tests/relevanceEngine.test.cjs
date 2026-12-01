const test = require("node:test");
const assert = require("node:assert/strict");
const { require: tsRequire } = require("tsx/cjs/api");
const { calculateRelevanceScore: score } = tsRequire("../src/search/relevanceScoring.ts", __filename);
const { rankProductsByRelevance: rank } = tsRequire("../src/search/relevanceRanking.ts", __filename);
for (const [field, weight] of Object.entries({name:40,sku:30,brand:20,category:15,description:8,highlights:5,specifications:3})) {
  test(`weight: ${field}`, () => assert.equal(score({[field]:"alpha beta"}, "beta").tokenScore, weight));
}
for (const [field, value, query, expected] of [
  ["name","alpha","alpha",140], ["name","alpha beta","alpha",80], ["name","alpha beta","beta",65],
  ["sku","SS-1","ss-1",230], ["brand","alpha","alpha",40], ["category","alpha","alpha",30],
]) test(`bonus ${field} ${expected}`, () => assert.equal(score({[field]:value},query).score,expected));
test("all fields accumulate", () => assert.equal(score({name:"alpha",sku:"alpha",brand:"alpha",category:"alpha",description:"alpha",highlights:["alpha"],specifications:["alpha"]},"alpha").tokenScore,121));
test("duplicate tokens and array items", () => assert.equal(score({highlights:["alpha","alpha"]},"alpha ALPHA").score,5));
test("cross field AND", () => assert.equal(score({brand:"alpha",name:"beta"},"alpha beta").score,60));
test("missing token excludes", () => {const r=score({name:"alpha"},"alpha beta"); assert.equal(r.eligible,false); assert.equal(r.score,0);});
test("empty query", () => {const r=score({}," "); assert.equal(r.eligible,true); assert.equal(r.score,0);});
test("literal punctuation", () => assert.equal(score({description:"100%"},"%").score,8));
test("unknown field ignored", () => assert.equal(score({image:"alpha"},"alpha").eligible,false));
const products = Object.freeze([{id:3,fields:{name:"alpha"}},{id:1,fields:{name:"alpha"}},{id:2,fields:{description:"alpha"}},{id:4,fields:{name:"beta"}}]);
test("rank and tie break", () => assert.deepEqual(rank(products,"alpha").map(x=>x.product.id),[1,3,2]));
test("empty rank by id", () => assert.deepEqual(rank(products,"").map(x=>x.product.id),[1,2,3,4]));
test("input order preserved", () => {rank(products,"alpha");assert.deepEqual(products.map(x=>x.id),[3,1,2,4]);});
