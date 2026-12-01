/**
 * count_and_share.test.js：第2版の確認（数える・画像で保存・Xに共有）。
 * 受け入れ基準：AC-7・AC-17・AC-27〜AC-41（ブラウザで目で見る確認が要るものは QA が行う。ここは計算と決まりごと）
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const helpers = require("./helpers");

const plan = helpers.load("count_plan.js");
const cardPlan = helpers.load("share_card_plan.js");
const shareX = helpers.load("share_x.js");
const { BOARD_LINES } = helpers.load("board_lines.js");
const { WORRIES, STATES } = helpers.load("choices.js");
const { findLines } = helpers.load("find_lines.js");
const { buildMeeting } = helpers.load("pick_by_weight.js");

const html = helpers.readWeb("index.html");

// 公開サイトで開いたときの環境
const PUBLIC_ENV = { protocol: "https:", hostname: "yu-ceo.github.io", referrer: "", doNotTrack: null, globalPrivacyControl: undefined, randomValue: "abc" };

// 画像・共有に入ってはいけない一般の目印（名前の一部・日付の年）
const BANNED_IN_OUTPUT = ["Yu", "20"];

/**
 * 全18通りで会議を作り、出た役員のidの一覧を順に渡す。
 * @param {function(string[], Object, Object): void} callback 出た役員のid・悩み・状況
 */
function forEachMeetingOfficerIds(callback) {
  WORRIES.forEach((worry) => {
    STATES.forEach((state) => {
      const meeting = buildMeeting(findLines(BOARD_LINES, worry.id, state.id), helpers.makeSeededRng(7));
      callback(meeting.talks.map((talk) => talk.id), worry, state);
    });
  });
}

test("AC-27: 公開サイトで開くと、計測の送り先は yuceo.goatcounter.com・ページの場所は /ai-board-trial/", () => {
  const result = plan.planPageView(PUBLIC_ENV);
  assert.strictEqual(result.send, true);
  const url = new URL(result.url);
  assert.strictEqual(url.host, "yuceo.goatcounter.com");
  assert.strictEqual(url.searchParams.get("p"), "/ai-board-trial/");
  assert.strictEqual(url.searchParams.get("e"), null);
});

test("AC-27: 前のページは、サイト名だけを送る（パス・? 以降は捨てる）", () => {
  const result = plan.planPageView(Object.assign({}, PUBLIC_ENV, { referrer: "https://www.tiktok.com/@name/video/1?lang=ja&x=secret" }));
  assert.strictEqual(new URL(result.url).searchParams.get("r"), "https://www.tiktok.com");
  assert.strictEqual(plan.buildReferrerSite("not a url"), "");
  assert.strictEqual(plan.buildReferrerSite(""), "");
});

test("AC-28: 日記ボタンは、決まった名前 ai-board-trial-diary のイベントとして1回送る", () => {
  const result = plan.planDiaryClick(PUBLIC_ENV);
  assert.strictEqual(result.send, true);
  const url = new URL(result.url);
  assert.strictEqual(url.host, "yuceo.goatcounter.com");
  assert.strictEqual(url.searchParams.get("p"), "ai-board-trial-diary");
  assert.strictEqual(url.searchParams.get("e"), "true");
  assert.ok(helpers.readWeb("app.js").includes('byId("go-diary").addEventListener("click", root.CountSend.countDiaryClick)'));
  assert.ok(/id="go-diary" href="https:\/\/yu-ceo\.github\.io\/diary\/"/.test(html)); // 日記のページはそのまま開く
});

test("AC-29: 計測の関数は選んだ内容を受け取らず、送る値は決まった文字・サイト名・乱数だけ", () => {
  // 受け取るのは環境の入れ物1つだけ（悩み・状況・発言・次の一歩・役員の引数が無い）
  assert.strictEqual(plan.planPageView.length, 1);
  assert.strictEqual(plan.planDiaryClick.length, 1);
  const urls = [plan.planPageView(PUBLIC_ENV).url, plan.planDiaryClick(PUBLIC_ENV).url];
  urls.forEach((urlText) => {
    const keys = Array.from(new URL(urlText).searchParams.keys()).sort();
    assert.ok(["e", "p", "r", "rnd"].join() === keys.join() || ["p", "r", "rnd"].join() === keys.join(), keys.join());
  });
  // 出た役員・悩み・状況の言葉が、送るURLに混ざらない（全18通り）
  forEachMeetingOfficerIds((ids, worry, state) => {
    urls.forEach((urlText) => {
      ids.forEach((id) => assert.ok(!urlText.includes(id), `${urlText} に ${id}`));
      assert.ok(!decodeURIComponent(urlText).includes(worry.label));
      assert.ok(!decodeURIComponent(urlText).includes(state.label));
    });
  });
  // ページのURLの ? 以降は読まない
  assert.ok(!helpers.readWeb("count_send.js").includes("location.search"));
  assert.ok(!helpers.readWeb("count_plan.js").includes("search"));
});

test("AC-30: 会議・もう一度・画像・Xのファイルは、計測を呼ばない。計測を呼ぶのは app.js の2か所だけ", () => {
  ["share_save.js", "share_image.js", "share_card_plan.js", "share_x.js", "board_view.js", "after_result.js", "choice_form.js"].forEach((name) => {
    const source = helpers.readWeb(name);
    assert.ok(!source.includes("CountSend") && !source.includes("CountPlan"), `${name} が計測を呼んでいます`);
  });
  const appSource = helpers.readWeb("app.js");
  assert.strictEqual((appSource.match(/CountSend\./g) || []).length, 2);
  assert.ok(appSource.includes("root.CountSend.countPageView()"));
});

test("AC-31: 手元（file:・localhost）・Do Not Track・GPC のときは送らない", () => {
  const local = [
    { protocol: "file:", hostname: "" },
    { protocol: "http:", hostname: "localhost" },
    { protocol: "https:", hostname: "example.com" },
    { protocol: "http:", hostname: "yu-ceo.github.io" }
  ];
  local.forEach((place) => {
    assert.strictEqual(plan.planPageView(Object.assign({}, PUBLIC_ENV, place)).send, false);
    assert.strictEqual(plan.planDiaryClick(Object.assign({}, PUBLIC_ENV, place)).send, false);
  });
  const dnt = Object.assign({}, PUBLIC_ENV, { doNotTrack: "1" });
  const gpc = Object.assign({}, PUBLIC_ENV, { globalPrivacyControl: true });
  [dnt, gpc].forEach((env) => {
    assert.strictEqual(plan.planPageView(env).send, false);
    assert.strictEqual(plan.planDiaryClick(env).send, false);
  });
});

test("AC-32: Cookie・ブラウザの保存領域を使わない", () => {
  ["document.cookie", "localStorage", "sessionStorage", "indexedDB", "caches."].forEach((word) => {
    helpers.listWebFiles().forEach((name) => assert.ok(!helpers.readWeb(name).includes(word), `${name} に ${word}`));
  });
});

test("AC-33: 計測が失敗しても何も表示しない（エラーを受け止めて何もしない作り）", () => {
  const source = helpers.readWeb("count_send.js");
  assert.ok(source.includes(".catch(function () {})"));
  assert.ok(/try \{[\s\S]*\} catch \(error\)/.test(source));
  assert.ok(!source.includes("alert(") && !source.includes("console."));
});

test("AC-34: CSP で外に足すのは計測の送り先（yuceo.goatcounter.com）だけ", () => {
  const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  const hosts = csp.match(/https?:\/\/[^\s;]+/g) || [];
  assert.deepStrictEqual(Array.from(new Set(hosts)), ["https://yuceo.goatcounter.com"]);
  assert.ok(csp.includes("connect-src https://yuceo.goatcounter.com"));
  assert.ok(csp.includes("script-src 'self'"));
  assert.ok(csp.includes("form-action 'none'"));
  // 送り先の文字は、計測のファイル以外のコードに書かれていない
  helpers.listWebFiles().filter((name) => name.endsWith(".js") && name !== "count_plan.js").forEach((name) => {
    assert.ok(!helpers.readWeb(name).includes("goatcounter"), `${name} に送り先があります`);
  });
});

test("AC-35: 画像は 1200×675 の PNG。保存ボタンとファイル名がある。iPhone・iPad は長押しの画面から", () => {
  const result = cardPlan.buildCardPlan(["cto", "cfo", "aoi"]);
  assert.strictEqual(result.width, 1200);
  assert.strictEqual(result.height, 675);
  assert.strictEqual(result.fileName, "ai-board-trial.png");
  assert.ok(/id="save-img"/.test(html) && html.includes("長押しで保存できます"));
  assert.strictEqual(cardPlan.needsLongPressSheet({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", platform: "iPhone", maxTouchPoints: 5 }), true);
  assert.strictEqual(cardPlan.needsLongPressSheet({ userAgent: "Mozilla/5.0 (Macintosh)", platform: "MacIntel", maxTouchPoints: 5 }), true); // iPad
  assert.strictEqual(cardPlan.needsLongPressSheet({ userAgent: "Mozilla/5.0 (Windows NT 10.0)", platform: "Win32", maxTouchPoints: 0 }), false);
  assert.strictEqual(cardPlan.needsLongPressSheet({ userAgent: "Mozilla/5.0 (Macintosh)", platform: "MacIntel", maxTouchPoints: 0 }), false);
});

test("AC-36: 画像に載るのは、題名・決まった1文・ページの場所と、出た役員3人の名札だけ（全18通り）", () => {
  const { OFFICERS } = helpers.load("officers.js");
  forEachMeetingOfficerIds((ids) => {
    const result = cardPlan.buildCardPlan(ids);
    assert.deepStrictEqual(result.officers.map((o) => o.id), ids); // 画面の結果と同じ人・同じ順
    assert.strictEqual(result.officers.length, 3);
    result.officers.forEach((o) => {
      assert.strictEqual(o.name, OFFICERS[o.id].name);
      assert.strictEqual(o.image, OFFICERS[o.id].image);
    });
    assert.strictEqual(result.title, "AI役員会議おためし");
    assert.strictEqual(result.line, "AI役員3人が会議して、次の一歩を1つくれました");
    assert.strictEqual(result.urlText, "yu-ceo.github.io/ai-board-trial");
  });
  assert.ok(helpers.readWeb("app.js").includes("meeting.talks.map")); // 画像に渡す役員は、画面に出た役員
});

test("AC-37: 画像を作る関数は役員のidの一覧だけを受け取り、画像の文字に選んだ内容・日付・社内の言葉が入らない（全18通り）", () => {
  assert.strictEqual(cardPlan.buildCardPlan.length, 1);
  const drawSource = helpers.readWeb("share_image.js");
  assert.ok(/async function drawShareImage\(officerIds\)/.test(drawSource));
  forEachMeetingOfficerIds((ids, worry, state) => {
    const meeting = buildMeeting(findLines(BOARD_LINES, worry.id, state.id), helpers.makeSeededRng(11));
    const result = cardPlan.buildCardPlan(ids);
    const texts = [result.title, result.line, result.urlText]
      .concat(result.officers.map((o) => o.name + o.role + o.initial))
      .join("|");
    [worry.label, state.label, meeting.next, meeting.secretary].concat(meeting.talks.map((t) => t.text)).forEach((phrase) => {
      assert.ok(!texts.includes(phrase), `画像の文字に「${phrase}」が入っています`);
    });
    BANNED_IN_OUTPUT.forEach((word) => assert.ok(!texts.includes(word), `画像の文字に ${word}`));
  });
  // 秘書は載らない・知らないidは載らない・4人渡しても3人まで
  assert.deepStrictEqual(cardPlan.buildCardPlan(["secretary", "cmo", "xxx", "cto", "cfo", "aoi"]).officers.map((o) => o.id), ["cmo", "cto", "cfo"]);
});

test("AC-38: Xに投稿するは、新しいタブで投稿画面（決まった共有文＋ページのURL）を開くリンク。自動投稿しない", () => {
  const url = new URL(shareX.buildPostUrl());
  assert.strictEqual(url.origin + url.pathname, "https://x.com/intent/post");
  assert.strictEqual(url.searchParams.get("text"), "AI役員3人に会議してもらったら、次の一歩が1つ届いた #AI役員会議おためし");
  assert.strictEqual(url.searchParams.get("url"), "https://yu-ceo.github.io/ai-board-trial/");
  assert.ok(/id="post-x" target="_blank" rel="noopener noreferrer"/.test(html));
});

test("AC-39: 共有文を作る関数は引数を受け取らず、選んだ内容・役員が入らない（全18通り）", () => {
  assert.strictEqual(shareX.buildPostUrl.length, 0);
  const before = shareX.buildPostUrl();
  forEachMeetingOfficerIds((ids, worry, state) => {
    const decoded = decodeURIComponent(shareX.buildPostUrl());
    assert.strictEqual(shareX.buildPostUrl(), before); // 何回作っても同じ（選んだ内容に左右されない）
    assert.ok(!decoded.includes(worry.label) && !decoded.includes(state.label));
  });
  BANNED_IN_OUTPUT.filter((word) => word !== "20").forEach((word) => assert.ok(!before.includes(word)));
});

test("AC-40: 画像は外に送らず、ブラウザの中で作る。外のフォント・外の絵を読み込まない", () => {
  ["share_image.js", "share_save.js", "share_card_plan.js"].forEach((name) => {
    const source = helpers.readWeb(name);
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|FontFace|https?:\/\//.test(source), `${name} が外と通信しそうです`);
  });
  assert.ok(helpers.readWeb("share_image.js").includes('document.createElement("canvas")'));
  assert.ok(!/@font-face|fonts\.googleapis/.test(helpers.readWeb("style.css")));
});

test("AC-41: 画像の2つのボタンは44px以上・2列で360px幅に収まる。目立つボタンは日記の1つだけ（AC-17）", () => {
  const css = helpers.readWeb("style.css");
  assert.ok(/--btn-sub-h:48px/.test(css));
  assert.ok(/\.btn-sub\{min-height:var\(--btn-sub-h\)/.test(css));
  assert.ok(/\.share-row\{display:grid;grid-template-columns:1fr 1fr/.test(css));
  const afterArea = html.slice(html.indexOf('id="after"'), html.indexOf('id="fail-area"'));
  assert.strictEqual((afterArea.match(/btn-main/g) || []).length, 1);
  // 並び：日記ボタン → 画像・X → もう一度（文字リンク）
  const order = ['id="go-diary"', 'id="save-img"', 'id="post-x"', 'id="again"'].map((word) => afterArea.indexOf(word));
  assert.deepStrictEqual(order.slice().sort((a, b) => a - b), order);
  assert.ok(!order.includes(-1));
});

test("AC-7（12-01 改訂）：会議をはじめる・もう一度・画像・Xの動きに通信が無い（通信できるのは count_send.js だけ）", () => {
  helpers.listWebFiles().filter((name) => name.endsWith(".js") && name !== "count_send.js").forEach((name) => {
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|new Image\(\)\.src|WebSocket/.test(helpers.readWeb(name)), `${name} に通信があります`);
  });
});
