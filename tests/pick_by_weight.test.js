/**
 * pick_by_weight.test.js：重みつきの選び方の確認（乱数を外から渡す）。
 * 受け入れ基準：AC-23・AC-24・AC-25
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const helpers = require("./helpers");

const { pickOfficers, pickOne } = helpers.load("pick_by_weight.js");

test("AC-23: 重み0の役員は、何回試しても出ない", () => {
  const weights = { cmo: 0, cfo: 3, cto: 2, aoi: 1, ciso: 0 };
  const rng = helpers.makeSeededRng(7);
  for (let i = 0; i < 2000; i++) {
    const picked = pickOfficers(weights, 3, rng);
    assert.ok(!picked.includes("cmo") && !picked.includes("ciso"));
  }
});

test("AC-23: 重み0を除いて3人に満たないときは、いる人数だけ返す（落ちない）", () => {
  assert.deepStrictEqual(pickOfficers({ cmo: 0, cfo: 2 }, 3, helpers.makeSeededRng(1)), ["cfo"]);
});

test("AC-24: 何回試しても、同じ役員が2回出ない", () => {
  const weights = { cmo: 1, cfo: 5, cto: 5, aoi: 1 };
  const rng = helpers.makeSeededRng(99);
  for (let i = 0; i < 2000; i++) {
    const picked = pickOfficers(weights, 3, rng);
    assert.strictEqual(new Set(picked).size, picked.length);
    assert.strictEqual(picked.length, 3);
  }
});

test("AC-24: 乱数が1に近い・0のときも、範囲外にならず重複しない", () => {
  const weights = { a: 1, b: 1, c: 1 };
  [0, 0.9999999, 1].forEach((value) => {
    const picked = pickOfficers(weights, 3, helpers.makeFixedRng([value]));
    assert.strictEqual(new Set(picked).size, 3);
  });
});

test("AC-25: 重み3の役員のほうが、重み1の役員より多く出る（1,000回）", () => {
  const weights = { high: 3, low: 1, other1: 1, other2: 1 };
  const counts = { high: 0, low: 0, other1: 0, other2: 0 };
  const rng = helpers.makeSeededRng(2024);
  for (let i = 0; i < 1000; i++) {
    pickOfficers(weights, 3, rng).forEach((id) => { counts[id] += 1; });
  }
  assert.ok(counts.high > counts.low, `high=${counts.high} low=${counts.low}`);
});

test("AC-22: 候補から1つ選ぶとき、乱数しだいで違う文が選ばれる", () => {
  const candidates = ["あ", "い", "う"];
  assert.strictEqual(pickOne(candidates, helpers.makeFixedRng([0])), "あ");
  assert.strictEqual(pickOne(candidates, helpers.makeFixedRng([0.5])), "い");
  assert.strictEqual(pickOne(candidates, helpers.makeFixedRng([0.99])), "う");
});
