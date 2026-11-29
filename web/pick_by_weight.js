/**
 * pick_by_weight.js：重みつきの確率で役員3人と、各発言・次の一歩の候補を選ぶ（画面を使わない）。
 * 主な関数：pickOfficers（重みで役員を重複なしに選ぶ）・pickOne（候補から1つ）・buildMeeting（会議1回分を作る）
 * 乱数（0以上1未満の数を返す関数）は外から渡せる。ふだんは Math.random、テストでは決まった値を渡す。
 * 使うファイル：app.js・tests/
 */
(function (root) {
  "use strict";

  var MEMBER_COUNT = 3; // 役員の人数。秘書は別に毎回出る（仕様：秘書1＋役員3）

  /**
   * 乱数の値から、リストの添字を安全に作る。
   * @param {number} length リストの長さ
   * @param {function(): number} rng 乱数
   * @returns {number} 0〜length-1 の整数（rng が1以上を返しても範囲に収める）
   */
  function indexFromRandom(length, rng) {
    var index = Math.floor(rng() * length);
    return Math.min(Math.max(index, 0), length - 1);
  }

  /**
   * 重みつきで役員を count 人、重複なしで選ぶ。重み0以下は選ばない。
   * @param {Object<string, number>} weights 役員id → 重み
   * @param {number} count 選ぶ人数
   * @param {function(): number} rng 乱数
   * @returns {string[]} 選ばれた役員idの並び。重み1以上の役員が足りなければ、いる人数だけ
   */
  function pickOfficers(weights, count, rng) {
    var pool = [];
    Object.keys(weights).forEach(function (id) {
      if (weights[id] > 0) { pool.push({ id: id, weight: weights[id] }); }
    });

    var picked = [];
    while (picked.length < count && pool.length > 0) {
      var total = 0;
      pool.forEach(function (entry) { total += entry.weight; });

      var remaining = rng() * total;
      var chosenIndex = pool.length - 1; // 計算の誤差で最後まで残ったときの保険
      for (var i = 0; i < pool.length; i++) {
        remaining -= pool[i].weight;
        if (remaining < 0) { chosenIndex = i; break; }
      }
      picked.push(pool[chosenIndex].id);
      pool.splice(chosenIndex, 1); // 取り除くので、同じ役員は2回出ない
    }
    return picked;
  }

  /**
   * 候補の中から1つ選ぶ。
   * @param {string[]} candidates 候補（1つ以上）
   * @param {function(): number} rng 乱数
   * @returns {string} 選ばれた候補
   */
  function pickOne(candidates, rng) {
    return candidates[indexFromRandom(candidates.length, rng)];
  }

  /**
   * 会議1回分（秘書の進行・役員3人の発言・次の一歩）を作る。
   * @param {{weights: Object, secretary: string[], lines: Object, next: string[]}} data 組み合わせのデータ
   * @param {function(): number} rng 乱数
   * @returns {{secretary: string, talks: Array<{id: string, text: string}>, next: string}}
   */
  function buildMeeting(data, rng) {
    var officerIds = pickOfficers(data.weights, MEMBER_COUNT, rng);
    var talks = officerIds.map(function (id) {
      return { id: id, text: pickOne(data.lines[id], rng) };
    });
    return {
      secretary: pickOne(data.secretary, rng),
      talks: talks,
      next: pickOne(data.next, rng)
    };
  }

  var api = { MEMBER_COUNT: MEMBER_COUNT, pickOfficers: pickOfficers, pickOne: pickOne, buildMeeting: buildMeeting };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.PickByWeight = api; }
})(typeof window !== "undefined" ? window : globalThis);
