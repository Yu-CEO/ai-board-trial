/**
 * choices.js：選択肢（悩みの種類6つ・今の状況3つ）のデータ。
 * 主な中身：WORRIES・STATES（id と画面に出す短い言葉）。6×3＝18通りが会議の文のキーになる。
 * 使うファイル：choice_form.js（ボタンの表示）・choice_state.js・tests/
 * idを変えるときは board_lines.js のキーも同時に直す。
 */
(function (root) {
  "use strict";

  var WORRIES = [
    { id: "time", label: "時間が足りない" },
    { id: "motivation", label: "やる気が続かない" },
    { id: "where", label: "何から始めればいいか分からない" },
    { id: "alone", label: "ひとりで抱えている" },
    { id: "messy", label: "考えがまとまらない" },
    { id: "noresult", label: "続けても成果が見えない" }
  ];

  var STATES = [
    { id: "none", label: "まだ何もしていない" },
    { id: "stuck", label: "始めたけど止まっている" },
    { id: "flat", label: "続けているが手応えがない" }
  ];

  var api = { WORRIES: WORRIES, STATES: STATES };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.Choices = api; }
})(typeof window !== "undefined" ? window : globalThis);
