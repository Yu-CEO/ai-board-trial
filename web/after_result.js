/**
 * after_result.js：結果のあとの案内（日記への導線・「もう一度えらぶ」・「選んだ内容を消しました」のお知らせ）。
 * 主な関数：init（「もう一度えらぶ」を押したときの動きを登録）・show・hide・showToast（お知らせ）
 * 導線ボタンのリンク先は index.html に直接書いてある（portal の日記）。
 * 注意書きは index.html の最後に常に表示している。
 * 使うファイル：app.js
 */
(function (root) {
  "use strict";

  var TOAST_MS = 2200; // 「選んだ内容を消しました」を見せる時間。読めて、邪魔にならない長さ

  /**
   * 導線エリアを使えるようにする。
   * @param {function(): void} onAgain 「もう一度えらぶ」を押したときに呼ぶ関数
   */
  function init(onAgain) {
    document.getElementById("again").addEventListener("click", onAgain);
  }

  /**
   * 結果のあとの案内を出す。
   */
  function show() {
    document.getElementById("after").hidden = false;
    document.getElementById("skip-hint").hidden = true;
  }

  /**
   * 結果のあとの案内を隠す（会議を始めるとき）。
   */
  function hide() {
    document.getElementById("after").hidden = true;
    document.getElementById("skip-hint").hidden = false;
  }

  /**
   * 短いお知らせ（例：「選んだ内容を消しました」「画像を保存しました」）を少しのあいだ出す。
   * @param {string} message お知らせの文
   */
  function showToast(message) {
    var toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    setTimeout(function () { toast.hidden = true; }, TOAST_MS);
  }

  root.AfterResult = { init: init, show: show, hide: hide, showToast: showToast };
})(typeof window !== "undefined" ? window : globalThis);
