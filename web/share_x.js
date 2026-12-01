/**
 * share_x.js：「Xに投稿する」ボタン。X の投稿画面のURL（決まった共有文＋ページのURL）を作ってリンクに入れる。
 * 主な関数：buildPostUrl（引数なし）・init（リンクにURLを入れる）
 * 引数が無いので、選んだ悩み・状況・会議の中身・出た役員は共有文にもURLにも入りようがない。押しても自動では投稿されない
 * （投稿画面が新しいタブで開くだけ。投稿は本人が X の画面で押す）。計測は送らない。
 * 使うファイル：app.js・tests/
 */
(function (root) {
  "use strict";

  var POST_TEXT = "AI役員3人に会議してもらったら、次の一歩が1つ届いた #AI役員会議おためし"; // 決まった共有文
  var PAGE_URL = "https://yu-ceo.github.io/ai-board-trial/"; // 共有するページのURL
  var POST_BASE = "https://x.com/intent/post"; // X の投稿画面

  /**
   * X の投稿画面のURLを作る。
   * @returns {string} 例：https://x.com/intent/post?text=…&url=…
   */
  function buildPostUrl() {
    return POST_BASE + "?text=" + encodeURIComponent(POST_TEXT) + "&url=" + encodeURIComponent(PAGE_URL);
  }

  /**
   * 「Xに投稿する」リンクに、投稿画面のURLを入れる。
   * @param {HTMLAnchorElement} linkElement リンク（target="_blank" で新しいタブに開く）
   */
  function init(linkElement) {
    linkElement.href = buildPostUrl();
  }

  var api = { POST_TEXT: POST_TEXT, PAGE_URL: PAGE_URL, buildPostUrl: buildPostUrl, init: init };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.ShareX = api; }
})(typeof window !== "undefined" ? window : globalThis);
