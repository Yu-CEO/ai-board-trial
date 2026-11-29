/**
 * app.js：画面の流れだけを書く入口（選ぶ → 会議 → 結果のあと／もう一度）。
 * 細かい処理は各ファイルに任せる：choice_form.js（選ぶ）・find_lines.js と pick_by_weight.js（文と確率）・
 * board_view.js（会議の表示）・after_result.js（結果のあと）。
 * 選んだ内容はこのページの中だけで使い、送らない・保存しない（通信・Cookie・ブラウザの保存領域は使わない）。
 */
(function (root) {
  "use strict";

  /**
   * id から画面の部品を探す。
   * @param {string} id 部品のid
   * @returns {?HTMLElement} 部品（無ければ null）
   */
  function byId(id) { return document.getElementById(id); }

  /**
   * 最初の大きな見出しを閉じる／開く。会議の画面では閉じて、すぐ会議が見えるようにする。
   * @param {boolean} compact true で閉じる
   */
  function setCompact(compact) {
    byId("top").hidden = compact;
    byId("bar-title").hidden = !compact;
  }

  /**
   * 会議の文が読み込めなかったときの画面を出す。
   */
  function showTrouble() {
    setCompact(true);
    byId("pick-area").hidden = true;
    byId("board-area").hidden = true;
    byId("dock").hidden = true;
    byId("fail-area").hidden = false;
  }

  /**
   * 結果の画面に切り替えて、会議を順に出す。
   * @param {{worry: string, state: string}} selection 選んだ内容
   * @param {Object} data 組み合わせのデータ
   */
  function showMeeting(selection, data) {
    var meeting = root.PickByWeight.buildMeeting(data, Math.random);
    var worryText = root.ChoiceState.labelOf(root.Choices.WORRIES, selection.worry);
    var stateText = root.ChoiceState.labelOf(root.Choices.STATES, selection.state);
    byId("asked-text").textContent = worryText + "／" + stateText;

    setCompact(true);
    byId("pick-area").hidden = true;
    byId("dock").hidden = true;
    byId("board-area").hidden = false;
    root.AfterResult.hide();
    root.BoardView.play(byId("board"), meeting, root.AfterResult.show);
  }

  /**
   * 「会議をはじめる」が押されたとき。足りなければ赤くして、その質問へ移る。
   */
  function handleStart() {
    var selection = root.ChoiceForm.getSelection();
    var missing = root.ChoiceState.firstMissing(selection);
    if (missing) {
      root.ChoiceForm.markMissing();
      root.DomHelper.scrollTo(byId(missing === "worry" ? "step-worry" : "step-state"), false);
      return;
    }
    var data = root.FindLines.findLines(root.BOARD_LINES, selection.worry, selection.state);
    if (!data) { showTrouble(); return; }
    showMeeting(selection, data);
  }

  /**
   * 「もう一度えらぶ」：選んだものを消して、最初の画面に戻る。
   */
  function handleAgain() {
    root.BoardView.stop();
    root.ChoiceForm.reset();
    byId("board").textContent = "";
    setCompact(false);
    byId("board-area").hidden = true;
    byId("pick-area").hidden = false;
    byId("dock").hidden = false;
    window.scrollTo(0, 0);
    root.AfterResult.showToast();
  }

  /**
   * ページを開いたときの準備。
   */
  function start() {
    root.ChoiceForm.renderCrewFaces();
    root.ChoiceForm.init({ onWorryChosen: function () { root.DomHelper.scrollTo(byId("step-state"), false); } });
    root.AfterResult.init(handleAgain);
    byId("start").addEventListener("click", handleStart);
    byId("reload").addEventListener("click", function () { window.location.reload(); });
    byId("board-area").addEventListener("click", function (event) {
      if (event.target.closest("a,button")) { return; }
      root.BoardView.showAll(byId("board"), root.AfterResult.show); // 画面を押すと全部すぐ出す
    });
    if (!root.BOARD_LINES) { showTrouble(); } // データが読めなかったとき
  }

  start();
})(typeof window !== "undefined" ? window : globalThis);
