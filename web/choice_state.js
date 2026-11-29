/**
 * choice_state.js：「選んだ状態」の判定（画面を使わない計算だけ）。
 * 主な関数：isReady（2つ選び終えたか）・firstMissing（足りない質問はどれか）・labelOf（idから表示の言葉）
 * 使うファイル：choice_form.js・app.js・tests/
 */
(function (root) {
  "use strict";

  /**
   * 悩みと状況の両方を選んだかを返す。
   * @param {{worry: ?string, state: ?string}} selection 今の選択
   * @returns {boolean} 両方選んでいれば true（例：{worry:"time", state:"none"} → true）
   */
  function isReady(selection) {
    return Boolean(selection.worry) && Boolean(selection.state);
  }

  /**
   * まだ選んでいない質問のうち、いちばん上のものを返す。
   * @param {{worry: ?string, state: ?string}} selection 今の選択
   * @returns {?string} "worry"・"state"・両方選び済みなら null
   */
  function firstMissing(selection) {
    if (!selection.worry) { return "worry"; }
    if (!selection.state) { return "state"; }
    return null;
  }

  /**
   * idから画面に出す言葉を探す。
   * @param {Array<{id: string, label: string}>} list 選択肢の一覧
   * @param {?string} id 探すid
   * @returns {string} 見つかった言葉。無ければ空文字
   */
  function labelOf(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { return list[i].label; }
    }
    return "";
  }

  var api = { isReady: isReady, firstMissing: firstMissing, labelOf: labelOf };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.ChoiceState = api; }
})(typeof window !== "undefined" ? window : globalThis);
