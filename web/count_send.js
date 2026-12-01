/**
 * count_send.js：計測を実際に送る（ページを開いたとき1回・日記ボタンを押したとき1回）。
 * 主な関数：countPageView・countDiaryClick。送るかどうか・送る値は count_plan.js が決める。
 * 送れなくても（遮断・通信なし）何も表示せず、会議・ボタンはいつもどおり動く。Cookie・ブラウザの保存領域は使わない。
 * 使うファイル：app.js。このファイルは、通信の道具（fetch）を使ってよい唯一のファイル（tests/page_rules.test.js の例外）。
 */
(function (root) {
  "use strict";

  var RANDOM_RANGE = 36 ** 6; // キャッシュ回避の乱数の範囲（36進数で最大6文字）。人を区別する値にはしない
  var pageViewSent = false; // 同じページで2回送らないための印

  /**
   * キャッシュ回避の乱数を作る。毎回変わり、どこにも保存しない。
   * @returns {string}
   */
  function makeRandomValue() {
    return Math.floor(Math.random() * RANDOM_RANGE).toString(36);
  }

  /**
   * ブラウザから、送るかの判断に要る情報だけを集める（選んだ内容・Cookie・画面の大きさは読まない）。
   * @returns {Object} count_plan.js に渡す情報
   */
  function readEnvironment() {
    return {
      protocol: window.location.protocol,
      hostname: window.location.hostname,
      referrer: document.referrer,
      doNotTrack: navigator.doNotTrack || window.doNotTrack,
      globalPrivacyControl: navigator.globalPrivacyControl,
      randomValue: makeRandomValue()
    };
  }

  /**
   * 1回だけ送る。ページを移っても送信が消えにくい fetch の keepalive を使い、使えなければ画像の読み込みで送る。
   * 失敗しても何もしない（数えられなくても困らないため）。
   * @param {string} url 送信用のURL
   */
  function sendOnce(url) {
    try {
      if (typeof fetch === "function") {
        fetch(url, { method: "GET", mode: "no-cors", keepalive: true, credentials: "omit" }).catch(function () {});
        return;
      }
      var image = document.createElement("img");
      image.alt = "";
      image.src = url; // ページには置かない。src を入れると読み込み（＝送信）が起きる
    } catch (error) {
      // 計測は無くても困らないので、何も表示しない
    }
  }

  /**
   * ページを開いたことを1回だけ数える。
   */
  function countPageView() {
    if (pageViewSent) { return; }
    pageViewSent = true;
    var plan = root.CountPlan.planPageView(readEnvironment());
    if (plan.send) { sendOnce(plan.url); }
  }

  /**
   * 「会議の日記を読む」が押されたことを数える（日記のページはそのまま開く）。
   */
  function countDiaryClick() {
    var plan = root.CountPlan.planDiaryClick(readEnvironment());
    if (plan.send) { sendOnce(plan.url); }
  }

  root.CountSend = { countPageView: countPageView, countDiaryClick: countDiaryClick };
})(typeof window !== "undefined" ? window : globalThis);
