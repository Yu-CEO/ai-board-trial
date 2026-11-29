/**
 * choice_form.js：悩みと今の状況を選ぶ画面（選択肢の表示・選んだ状態・「会議をはじめる」の押せる／押せない）。
 * 主な関数：init（選択肢を並べて、選ぶたびに通知する）・getSelection・reset・markMissing・renderCrewFaces
 * 計算の部分は choice_state.js に任せている。選んだ内容はこのページの中だけで持ち、送らない・保存しない。
 * 使うファイル：app.js
 */
(function (root) {
  "use strict";

  var create = root.DomHelper.create;
  var state = root.ChoiceState;

  var NEED_MESSAGE = "悩みと今の状況を1つずつ選んでください"; // AC-4の文
  var CREW_IDS = ["secretary", "cto", "cfo", "aoi", "producer"]; // 最初の画面に並べる顔

  var selection = { worry: null, state: null };
  var startButton = null;
  var messageElement = null;
  var onWorryChosen = null;

  /**
   * 選択肢1つ分（ラジオボタン＋✓の印＋言葉）を作る。✓があるので色だけに頼らない。
   * @param {{id: string, label: string}} choice 選択肢
   * @param {string} groupName ラジオボタンのグループ名
   * @returns {HTMLElement}
   */
  function createChoice(choice, groupName) {
    var label = create("label", "choice");
    var input = document.createElement("input");
    input.type = "radio";
    input.name = groupName;
    input.value = choice.id;
    label.appendChild(input);
    var mark = create("span", "mark", "✓");
    mark.setAttribute("aria-hidden", "true");
    label.appendChild(mark);
    label.appendChild(create("span", "", choice.label));
    return label;
  }

  /**
   * 選択肢の一覧を、指定の入れ物に並べる。
   * @param {HTMLElement} container 入れ物（fieldset）
   * @param {Array<{id: string, label: string}>} choices 選択肢
   * @param {string} groupName ラジオボタンのグループ名
   */
  function renderChoices(container, choices, groupName) {
    choices.forEach(function (choice) {
      container.appendChild(createChoice(choice, groupName));
    });
  }

  /**
   * 「会議をはじめる」の押せる／押せないと、下の案内文を今の選択に合わせる。
   */
  function updateDock() {
    var ready = state.isReady(selection);
    startButton.setAttribute("aria-disabled", ready ? "false" : "true");
    messageElement.textContent = "";
    if (!ready) {
      messageElement.textContent = NEED_MESSAGE;
      return;
    }
    var worryText = state.labelOf(root.Choices.WORRIES, selection.worry);
    var stateText = state.labelOf(root.Choices.STATES, selection.state);
    messageElement.appendChild(create("b", "", worryText));
    messageElement.appendChild(document.createTextNode(" × "));
    messageElement.appendChild(create("b", "", stateText));
  }

  /**
   * 選ぶたびに呼ばれる。選んだ内容を覚え、赤い「選んでください」を消す。
   * @param {Event} event change イベント
   */
  function handleChange(event) {
    var target = event.target;
    if (target.name === "worry") {
      selection.worry = target.value;
      document.getElementById("step-worry").classList.remove("need");
      if (!selection.state && onWorryChosen) { onWorryChosen(); } // 片手で迷わないよう、次の質問へ自動で移る
    }
    if (target.name === "state") {
      selection.state = target.value;
      document.getElementById("step-state").classList.remove("need");
    }
    updateDock();
  }

  /**
   * 画面を準備する。
   * @param {{onWorryChosen: function(): void}} hooks 悩みを選んだときに呼ぶ関数
   */
  function init(hooks) {
    onWorryChosen = hooks.onWorryChosen;
    startButton = document.getElementById("start");
    messageElement = document.getElementById("dock-message");
    renderChoices(document.getElementById("worry-list"), root.Choices.WORRIES, "worry");
    renderChoices(document.getElementById("state-list"), root.Choices.STATES, "state");
    document.addEventListener("change", handleChange);
    updateDock();
  }

  /**
   * 最初の画面の顔の列を作る。
   */
  function renderCrewFaces() {
    var container = document.getElementById("crew-faces");
    CREW_IDS.forEach(function (id) { container.appendChild(root.FaceView.createFace(id)); });
  }

  /**
   * 今の選択（悩みと状況のid）を、外から書き換えられないようにコピーして返す。
   * @returns {{worry: ?string, state: ?string}} 今の選択のコピー
   */
  function getSelection() {
    return { worry: selection.worry, state: selection.state };
  }

  /**
   * 選んでいない質問（悩み・状況）を赤くする。受け取るもの・返すもの：なし
   */
  function markMissing() {
    if (!selection.worry) { document.getElementById("step-worry").classList.add("need"); }
    if (!selection.state) { document.getElementById("step-state").classList.add("need"); }
  }

  /**
   * 選んだものを全部消して、最初の状態に戻す。
   */
  function reset() {
    selection.worry = null;
    selection.state = null;
    document.querySelectorAll(".choice input").forEach(function (input) { input.checked = false; });
    document.querySelectorAll(".step").forEach(function (step) { step.classList.remove("need"); });
    updateDock();
  }

  root.ChoiceForm = { init: init, renderCrewFaces: renderCrewFaces, getSelection: getSelection, markMissing: markMissing, reset: reset };
})(typeof window !== "undefined" ? window : globalThis);
