/**
 * board_data.test.js：会議の文のデータ（board_lines.js）と、全組み合わせの会議の確認。
 * 受け入れ基準：AC-1・AC-2・AC-3・AC-8・AC-10・AC-22・AC-26
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const helpers = require("./helpers");

const { BOARD_LINES } = helpers.load("board_lines.js");
const { WORRIES, STATES } = helpers.load("choices.js");
const { OFFICERS, CANDIDATE_IDS } = helpers.load("officers.js");
const { findLines } = helpers.load("find_lines.js");
const { buildMeeting } = helpers.load("pick_by_weight.js");

/**
 * 全18通りを順に処理する。
 * @param {function(Object, Object, ?Object): void} callback 受け取るもの：悩み・状況・その組み合わせのデータ
 */
function forEachCombination(callback) {
  WORRIES.forEach((worry) => {
    STATES.forEach((state) => callback(worry, state, findLines(BOARD_LINES, worry.id, state.id)));
  });
}

test("AC-2: 6×3＝18通りすべてにデータがある", () => {
  let count = 0;
  forEachCombination((worry, state, data) => {
    assert.ok(data, `${worry.id}|${state.id} のデータがありません`);
    count += 1;
  });
  assert.strictEqual(count, 18);
});

test("AC-2: 重みが1以上の役員は3人以上いて、全員に発言の候補がある", () => {
  forEachCombination((worry, state, data) => {
    const active = CANDIDATE_IDS.filter((id) => data.weights[id] > 0);
    assert.ok(active.length >= 3, `${worry.id}|${state.id}：役員が3人未満`);
    active.forEach((id) => {
      assert.ok(Array.isArray(data.lines[id]) && data.lines[id].length >= 1, `${worry.id}|${state.id}：${id} の候補が無い`);
    });
    assert.ok(data.secretary.length >= 1, "秘書の進行の候補が無い");
    assert.ok(data.next.length >= 1, "次の一歩の候補が無い");
  });
});

test("AC-1・AC-2: 全組み合わせで、秘書1＋役員3＋次の一歩1の会議ができる（毎回、全役員が名札と絵を持つ）", () => {
  forEachCombination((worry, state, data) => {
    const meeting = buildMeeting(data, helpers.makeSeededRng(1));
    assert.ok(meeting.secretary.length > 0);
    assert.strictEqual(meeting.talks.length, 3);
    assert.ok(meeting.next.length > 0);
    meeting.talks.forEach((talk) => {
      assert.ok(talk.text.length > 0);
      assert.ok(OFFICERS[talk.id].name && OFFICERS[talk.id].image, "名札か絵が無い");
    });
  });
});

test("AC-3: 全組み合わせ・たくさんの乱数で、同じ役員が2回出ず、役員は7人の中から出る", () => {
  forEachCombination((worry, state, data) => {
    for (let seed = 0; seed < 50; seed++) {
      const meeting = buildMeeting(data, helpers.makeSeededRng(seed));
      const ids = meeting.talks.map((talk) => talk.id);
      assert.strictEqual(new Set(ids).size, 3, `${worry.id}|${state.id}：役員が重複`);
      ids.forEach((id) => assert.ok(CANDIDATE_IDS.includes(id), `${id} は役員の候補にいない`));
    }
  });
});

test("AC-22: 同じ組み合わせで20回試すと、2通り以上の会議が出る（全組み合わせ）", () => {
  forEachCombination((worry, state, data) => {
    const seen = new Set();
    const rng = helpers.makeSeededRng(42);
    for (let i = 0; i < 20; i++) { seen.add(JSON.stringify(buildMeeting(data, rng))); }
    assert.ok(seen.size >= 2, `${worry.id}|${state.id}：会議が1通りしか出ない`);
  });
});

/**
 * データの文を全部集める。
 * @returns {string[]} 秘書・役員・次の一歩の文すべて
 */
function collectAllTexts() {
  const texts = [];
  Object.keys(BOARD_LINES).forEach((key) => {
    const data = BOARD_LINES[key];
    data.secretary.forEach((t) => texts.push(t));
    data.next.forEach((t) => texts.push(t));
    Object.keys(data.lines).forEach((id) => data.lines[id].forEach((t) => texts.push(t)));
  });
  return texts;
}

test("AC-8: 会議の文に、投資の助言にあたる言葉が入っていない", () => {
  const texts = collectAllTexts();
  assert.ok(texts.length > 100);
  texts.forEach((text) => {
    helpers.FORBIDDEN_ADVICE_WORDS.forEach((word) => {
      assert.ok(!text.includes(word), `「${word}」が入っています：${text}`);
    });
  });
});

test("AC-10: 会議の文に、機密にあたる言葉が入っていない", () => {
  collectAllTexts().forEach((text) => {
    helpers.FORBIDDEN_SECRET_WORDS.forEach((word) => {
      assert.ok(!text.includes(word), `「${word}」が入っています：${text}`);
    });
  });
});

test("AC-10: ページ・コードに、機密にあたる言葉が入っていない（このテストの禁止語の一覧は除く）", () => {
  helpers.listWebFiles().filter((name) => name !== "board_lines.js").forEach((name) => {
    const content = helpers.readWeb(name);
    helpers.FORBIDDEN_SECRET_WORDS.forEach((word) => {
      assert.ok(!content.includes(word), `${name} に「${word}」があります`);
    });
  });
});

test("AC-26: 重みと文はデータファイルだけにあり、コードには書かれていない", () => {
  const codeFiles = helpers.listWebFiles().filter((name) => name.endsWith(".js") && name !== "board_lines.js");
  const sampleTexts = collectAllTexts().slice(0, 40);
  codeFiles.forEach((name) => {
    const content = helpers.readWeb(name);
    sampleTexts.forEach((text) => assert.ok(!content.includes(text), `${name} に会議の文が書かれています`));
    assert.ok(!/weights\s*:\s*\{/.test(content), `${name} に重みが書かれています`);
  });
});
