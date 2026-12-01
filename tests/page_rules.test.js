/**
 * page_rules.test.js：選ぶ画面の判定と、ページの決まりごと（通信しない・注意書き・導線・部品名・大きさ）の確認。
 * 受け入れ基準：AC-4・AC-5・AC-7・AC-11・AC-12・AC-13・AC-14・AC-16・AC-17・AC-18・AC-19・AC-20（規約の一部）
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const helpers = require("./helpers");

const { isReady, firstMissing, labelOf } = helpers.load("choice_state.js");
const { WORRIES, STATES } = helpers.load("choices.js");

const html = helpers.readWeb("index.html");
const css = helpers.readWeb("style.css");

test("AC-4: どちらかを選んでいないと、始められない（足りない質問が分かる）", () => {
  assert.strictEqual(isReady({ worry: null, state: null }), false);
  assert.strictEqual(isReady({ worry: "time", state: null }), false);
  assert.strictEqual(isReady({ worry: null, state: "none" }), false);
  assert.strictEqual(isReady({ worry: "time", state: "none" }), true);
  assert.strictEqual(firstMissing({ worry: null, state: null }), "worry");
  assert.strictEqual(firstMissing({ worry: "time", state: null }), "state");
  assert.strictEqual(firstMissing({ worry: "time", state: "none" }), null);
});

test("AC-4: 開始ボタンは最初から押せない印（aria-disabled）で、案内文はコードにある", () => {
  assert.ok(/id="start"[^>]*aria-disabled="true"/.test(html));
  assert.ok(helpers.readWeb("choice_form.js").includes("悩みと今の状況を1つずつ選んでください"));
});

test("AC-13: 選択肢は短い言葉（15文字以内）で、選ぶと✓の印が出る作り", () => {
  WORRIES.concat(STATES).forEach((choice) => {
    assert.ok(choice.label.length <= 15, `${choice.label} が長い`);
  });
  assert.strictEqual(labelOf(WORRIES, "time"), "時間が足りない");
  assert.ok(css.includes(".choice:has(input:checked) .mark"));
  assert.ok(helpers.readWeb("choice_form.js").includes("✓"));
});

test("AC-5: 結果のあとの導線は、portal の日記へのリンク", () => {
  assert.ok(/id="go-diary" href="https:\/\/yu-ceo\.github\.io\/diary\/"/.test(html));
});

test("AC-17: 目立つボタン（btn-main）は、結果のあとの導線に1つ。もう一度えらぶは文字リンク", () => {
  const afterArea = html.slice(html.indexOf('id="after"'), html.indexOf('id="fail-area"'));
  assert.strictEqual((afterArea.match(/btn-main/g) || []).length, 1);
  assert.ok(/class="textlink" id="again"/.test(afterArea));
});

test("AC-11: 注意書き（計測のことも含む）が、いつも表示される場所に書かれている", () => {
  const notice = "選んだ内容はどこにも送りません。来た人数と「会議の日記を読む」が押された数だけを、Cookieを使わない計測で数えています。AI役員はキャラクターで、答えは参考です。投資の助言ではありません。";
  assert.ok(html.includes(notice));
  const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>"));
  assert.ok(footer.includes(notice));
  assert.ok(!/hidden/.test(footer));
  // 「何も送りません」と書いて数えていることを隠さない
  assert.ok(!html.includes("何も送りません"));
});

// 通信・保存・計測に使う仕組みの言葉。計測のファイルだけ、送り方の語を例外にする（AC-7・AC-32）
const FORBIDDEN_WORDS = ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "localStorage", "sessionStorage", "indexedDB", "document.cookie", "gtag", "dataLayer", "location.search", "history.pushState"];
const ALLOWED_WORDS_BY_FILE = { "count_send.js": ["fetch("] };

test("AC-7・AC-32：通信・保存・計測に使う仕組みの言葉は、計測のファイル（count_send.js の fetch のみ）以外に無い", () => {
  helpers.listWebFiles().forEach((name) => {
    const content = helpers.readWeb(name);
    const allowed = ALLOWED_WORDS_BY_FILE[name] || [];
    FORBIDDEN_WORDS.filter((word) => !allowed.includes(word)).forEach((word) => {
      assert.ok(!content.includes(word), `${name} に ${word} があります`);
    });
  });
});

test("AC-7: 外のサーバーを読み込まない（スクリプト・画像・CSS・フォント）", () => {
  assert.ok(!/<script[^>]+src="https?:/.test(html));
  assert.ok(!/<link[^>]+href="https?:/.test(html));
  assert.ok(!/@import|url\(\s*["']?https?:/.test(css));
});

test("AC-12: 最初の画面に、何のページかの1文がある", () => {
  assert.ok(html.includes("悩みを選ぶと、") && html.includes("「次の一歩」が") && html.includes("1つ届きます。"));
  assert.ok(html.indexOf("<h1>") < html.indexOf('id="worry-list"'));
});

test("AC-14: 発言の間隔は、5つ出して合計2秒以内。画面を押すと全部すぐ出す", () => {
  const source = helpers.readWeb("board_view.js");
  const firstDelay = Number(/FIRST_DELAY_MS = (\d+)/.exec(source)[1]);
  const step = Number(/STEP_MS = (\d+)/.exec(source)[1]);
  const lastShownAt = firstDelay + 4 * step; // 秘書・役員3人・次の一歩の5つ。最後は4つ目の間隔のあと
  assert.ok(lastShownAt <= 2000, `合計 ${lastShownAt}ms`);
  assert.ok(helpers.readWeb("app.js").includes("BoardView.showAll"));
});

test("AC-16: 押せる部分は44px以上（タップの大きさの設定）", () => {
  assert.ok(/--tap:44px/.test(css));
  assert.ok(/--btn-h:5\d+px/.test(css));
  assert.ok(/--choice-h:5\d+px/.test(css));
  assert.ok(/\.textlink\{[^}]*min-height:var\(--tap\)/.test(css));
  assert.ok(/\.dock\{position:sticky;bottom:0/.test(css)); // 開始ボタンは画面の下に付いてくる
});

test("AC-19: 横にはみ出さない設定（スマホ幅）", () => {
  assert.ok(/overflow-wrap:anywhere/.test(css));
  assert.ok(/overflow-x:hidden/.test(css));
  assert.ok(html.includes('name="viewport" content="width=device-width'));
});

test("AC-18: 画面の文に専門用語（AI以外の英字略語を説明なしで）が出ない：名札に説明がある", () => {
  const { OFFICERS } = helpers.load("officers.js");
  Object.keys(OFFICERS).forEach((id) => assert.ok(OFFICERS[id].role.length > 0, `${id} に説明が無い`));
});

test("規約：広告っぽい部品名（ad・banner・sponsor など）を class・id に使わない", () => {
  const pattern = /(?:class|id)="([^"]*)"/g;
  const bad = /(^|[\s_-])(ad|ads|adv|banner|sponsor)([\s_-]|$)/;
  let match;
  while ((match = pattern.exec(html)) !== null) { assert.ok(!bad.test(match[1]), `${match[1]} は使えません`); }
  const jsClassPattern = /create\("[a-z0-9]+", "([^"]*)"/g;
  helpers.listWebFiles().filter((n) => n.endsWith(".js")).forEach((name) => {
    const source = helpers.readWeb(name);
    while ((match = jsClassPattern.exec(source)) !== null) { assert.ok(!bad.test(match[1]), `${name}：${match[1]}`); }
  });
  const cssNames = css.match(/[.#][a-z][a-z0-9_-]*/g) || [];
  cssNames.forEach((name) => assert.ok(!bad.test(name.slice(1)), `${name} は使えません`));
});

test("規約：1ファイル300行以内（文のデータ board_lines.js は除く）", () => {
  helpers.listWebFiles().filter((name) => name !== "board_lines.js").forEach((name) => {
    const lineCount = helpers.readWeb(name).split("\n").length;
    assert.ok(lineCount <= 300, `${name} は ${lineCount} 行`);
  });
});

test("規約：各ファイルの先頭に日本語の説明コメントがある", () => {
  helpers.listWebFiles().forEach((name) => {
    const head = helpers.readWeb(name).slice(0, 400);
    assert.ok(/[ぁ-んァ-ン一-龥]/.test(head), `${name} の先頭に日本語のコメントがありません`);
  });
});
