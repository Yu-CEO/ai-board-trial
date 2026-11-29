/**
 * dom_helper.js：画面を作るときの小さな道具（要素を作る・動きの決まりに合わせてスクロールする）。
 * 主な関数：create（要素を作る）・scrollTo（画面を動かす）
 * 使うファイル：face_view.js・choice_form.js・board_view.js・after_result.js・app.js
 * 文字は textContent（ただの文字として入れる書き方）で入れるので、文にタグが混ざっても動かない。
 */
(function (root) {
  "use strict";

  /**
   * 要素を作る。
   * @param {string} tagName タグ名（例："p"）
   * @param {string} className class名（無ければ空文字）
   * @param {string=} text 入れる文字（省略可）
   * @returns {HTMLElement} 作った要素
   */
  function create(tagName, className, text) {
    var element = document.createElement(tagName);
    if (className) { element.className = className; }
    if (text !== undefined) { element.textContent = text; }
    return element;
  }

  /**
   * 要素の位置まで画面を動かす。「動きを減らす」設定のときは、ぱっと移る。
   * @param {HTMLElement} element 動き先
   * @param {boolean} instant true なら必ずぱっと移る
   */
  function scrollTo(element, instant) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var behavior = (instant || reduce) ? "auto" : "smooth";
    element.scrollIntoView({ behavior: behavior, block: "start" });
  }

  root.DomHelper = { create: create, scrollTo: scrollTo };
})(typeof window !== "undefined" ? window : globalThis);
