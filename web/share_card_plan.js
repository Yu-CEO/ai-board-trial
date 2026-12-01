/**
 * share_card_plan.js：共有画像に載せる文字と並びを決める（画面・canvas を使わない計算だけ）。
 * 主な関数：buildCardPlan（出た役員のidの一覧だけを受け取る）・needsLongPressSheet（iPhone・iPad かの判定）
 * 画像に入る文字は「題名・決まった1文・ページの場所・役員の名札」だけ。名前・悩み・状況・発言・次の一歩・日付は受け取らない。
 * 使うファイル：share_image.js・share_save.js・tests/
 */
(function (root) {
  "use strict";

  var officersData = (typeof module !== "undefined" && module.exports) ? require("./officers.js") : root.OfficersData;

  var CARD_WIDTH = 1200; // 画像の幅（px）。X で切れずに出る横長（16:9）
  var CARD_HEIGHT = 675; // 画像の高さ（px）
  var CARD_TITLE = "AI役員会議おためし";
  var CARD_LINE = "AI役員3人が会議して、次の一歩を1つくれました";
  var CARD_URL_TEXT = "yu-ceo.github.io/ai-board-trial";
  var CARD_FILE_NAME = "ai-board-trial.png";
  var MEMBER_COUNT = 3; // 画像に載せる役員の人数（秘書は載せない。「3人」の文と合わせるため）

  /**
   * 画像に載せる内容を決める。
   * @param {string[]} officerIds 画面に出た役員のid（秘書・知らないidは使わない。多くても3人まで）
   * @returns {{width: number, height: number, title: string, line: string, urlText: string, fileName: string,
   *   officers: Array<{id: string, name: string, role: string, initial: string, colorVar: string, image: string}>}}
   */
  function buildCardPlan(officerIds) {
    var officers = [];
    officerIds.forEach(function (id) {
      var officer = officersData.OFFICERS[id];
      if (!officer || id === officersData.SECRETARY_ID || officers.length >= MEMBER_COUNT) { return; }
      officers.push({ id: id, name: officer.name, role: officer.role, initial: officer.initial, colorVar: officer.colorVar, image: officer.image });
    });
    return {
      width: CARD_WIDTH, height: CARD_HEIGHT, title: CARD_TITLE, line: CARD_LINE,
      urlText: CARD_URL_TEXT, fileName: CARD_FILE_NAME, officers: officers
    };
  }

  /**
   * 「長押しで保存」の画面を最初から出すべき端末か。iPhone・iPad は、ダウンロードすると「ファイル」に入り、
   * X に添えるときに写真から選べず迷うため、写真に保存できる長押しにする。
   * @param {{userAgent: string, platform: string, maxTouchPoints: number}} device ブラウザの情報
   * @returns {boolean}
   */
  function needsLongPressSheet(device) {
    if (/iP(hone|ad|od)/.test(device.userAgent || "")) { return true; }
    // iPad は Mac と名乗ることがあるので、画面を触れるかも見る
    return device.platform === "MacIntel" && device.maxTouchPoints > 1;
  }

  var api = {
    CARD_WIDTH: CARD_WIDTH, CARD_HEIGHT: CARD_HEIGHT, CARD_TITLE: CARD_TITLE, CARD_LINE: CARD_LINE, CARD_URL_TEXT: CARD_URL_TEXT, CARD_FILE_NAME: CARD_FILE_NAME,
    buildCardPlan: buildCardPlan, needsLongPressSheet: needsLongPressSheet
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.ShareCardPlan = api; }
})(typeof window !== "undefined" ? window : globalThis);
