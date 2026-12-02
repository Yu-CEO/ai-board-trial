/**
 * time_spent.js：「ページを開いてから次の一歩まで、何秒かかったか」を測って見せる（第3版・12-02 追加）。
 * 本当に測った時間だけを出す。「何分浮いた」のような比べる数字は作らない（架空の数字を出さないため）。
 * 測った時間はこのページの中だけで使い、送らない・保存しない。
 * 主な関数：restart（測り始めを今にする）・show（結果のあとに時間を出す）・format（ミリ秒を「1分12秒」の形にする）
 * 使うファイル：app.js
 */
(function (root) {
  "use strict";

  var startedAt = 0; // 測り始めの時刻（ミリ秒）。最初はページを開いた時（performance.now() の 0）

  /**
   * 今の時刻（ミリ秒）。performance.now() が無い古い環境では Date.now() を使う。
   * @returns {number} ミリ秒
   */
  function now() {
    return root.performance && root.performance.now ? root.performance.now() : Date.now();
  }

  /**
   * ミリ秒を、読みやすい「48秒」「1分12秒」の形にする。60分以上は「60分以上」とだけ出す。
   * @param {number} ms ミリ秒
   * @returns {string} 表示する文字
   */
  function format(ms) {
    var seconds = Math.max(1, Math.round(ms / 1000));
    if (seconds >= 3600) { return "60分以上"; }
    var minutes = Math.floor(seconds / 60);
    var rest = seconds % 60;
    if (minutes === 0) { return rest + "秒"; }
    return rest === 0 ? minutes + "分" : minutes + "分" + rest + "秒";
  }

  /**
   * 測り始めを今にする（「もう一度えらぶ」を押したとき）。
   */
  function restart() {
    startedAt = now();
  }

  /**
   * 結果のあとに、かかった時間を表示する。
   * @param {HTMLElement} target 時間を書き込む部品
   */
  function show(target) {
    target.textContent = format(now() - startedAt);
  }

  var api = { format: format, restart: restart, show: show };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.TimeSpent = api; }
})(typeof window !== "undefined" ? window : globalThis);
