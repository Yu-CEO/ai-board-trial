/**
 * time_and_note.test.js：第3版（12-02）の「かかった時間」と「note への1行」の確認。
 * 受け入れ基準：AC-42・AC-43・AC-44
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const helpers = require("./helpers");

const { format } = helpers.load("time_spent.js");
const html = helpers.readWeb("index.html");
const afterArea = html.slice(html.indexOf('id="after"'), html.indexOf('id="fail-area"'));

test("AC-42: かかった時間は読みやすい形（秒・分秒）で出る", () => {
  assert.strictEqual(format(400), "1秒");
  assert.strictEqual(format(48 * 1000), "48秒");
  assert.strictEqual(format(60 * 1000), "1分");
  assert.strictEqual(format(72 * 1000), "1分12秒");
  assert.strictEqual(format(2 * 3600 * 1000), "60分以上");
});

test("AC-42: かかった時間は、結果のあとの案内の中にあり、比べる数字（浮いた・短縮）を出さない", () => {
  assert.ok(afterArea.includes('id="spent-time"'));
  const code = helpers.readWeb("time_spent.js");
  assert.ok(!/浮い|短縮|節約/.test(afterArea));
  assert.ok(!/fetch|sendBeacon|XMLHttpRequest|localStorage|sessionStorage|cookie/i.test(code));
});

test("AC-43: note への1行は文字リンクで、目立つボタンは日記の1つのまま", () => {
  assert.ok(/id="go-note" href="https:\/\/note\.com\/yu_ceo"/.test(afterArea));
  assert.ok(!/btn[^"]*" id="go-note"/.test(afterArea));
  assert.strictEqual((afterArea.match(/btn-main/g) || []).length, 1);
  assert.ok(afterArea.indexOf('id="go-diary"') < afterArea.indexOf('id="go-note"'));
});

test("AC-44: note のリンクを押しても計測は送らない（数えるのは来た人数と日記ボタンだけ）", () => {
  const app = helpers.readWeb("app.js");
  assert.ok(!/go-note/.test(app));
});
