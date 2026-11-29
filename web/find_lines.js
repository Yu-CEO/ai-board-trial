/**
 * find_lines.js：選んだ組み合わせから、会議の文のデータ（重み・候補）を取り出す。
 * 主な関数：makeKey（キーを作る）・findLines（データを探す）
 * 使うファイル：app.js・tests/（画面なしで試せる）
 */
(function (root) {
  "use strict";

  /**
   * 悩みと状況のidから、データのキーを作る。
   * @param {string} worryId 悩みのid
   * @param {string} stateId 状況のid
   * @returns {string} 例："time|stuck"
   */
  function makeKey(worryId, stateId) {
    return worryId + "|" + stateId;
  }

  /**
   * 組み合わせに合うデータを探す。
   * @param {Object} boardLines board_lines.js のデータ全体
   * @param {string} worryId 悩みのid
   * @param {string} stateId 状況のid
   * @returns {?{weights: Object, secretary: string[], lines: Object, next: string[]}} 見つからなければ null
   */
  function findLines(boardLines, worryId, stateId) {
    if (!boardLines) { return null; }
    var found = boardLines[makeKey(worryId, stateId)];
    return found || null;
  }

  var api = { makeKey: makeKey, findLines: findLines };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.FindLines = api; }
})(typeof window !== "undefined" ? window : globalThis);
