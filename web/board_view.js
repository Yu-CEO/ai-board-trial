/**
 * board_view.js：会議の表示（秘書→役員1→2→3→次の一歩の順に出す・名札と顔・自動スクロール）。
 * 主な関数：play（会議を順に出す）・showAll（全部すぐ出す）・stop（途中で止めて片付ける）
 * 使うファイル：app.js
 */
(function (root) {
  "use strict";

  var create = root.DomHelper.create;
  var officers = root.OfficersData.OFFICERS;

  var FIRST_DELAY_MS = 300; // 「…」を見せてから最初の発言を出すまで。会議が始まった感じのため
  var STEP_MS = 400; // 発言と発言のあいだ。5つ出して合計2秒以内（AC-14）
  var NEXT_STEP_TITLE = "あなたの次の一歩";
  var NEXT_STEP_TAGS = ["今日〜今週", "ひとりで", "お金をかけずに"]; // 次の一歩の決まり（仕様）

  var timers = [];

  /**
   * 発言1つ分（顔＋名札＋吹き出し）を作る。
   * @param {string} officerId 話す人のid
   * @param {string} text 発言
   * @returns {HTMLElement}
   */
  function createTalk(officerId, text) {
    var officer = officers[officerId];
    var talk = create("div", "talk " + officerId);
    talk.style.setProperty("--who", "var(" + officer.colorVar + ")");
    talk.appendChild(root.FaceView.createFace(officerId));

    var body = create("div", "talk-body");
    var tag = create("p", "tag", officer.name);
    tag.appendChild(create("small", "", officer.role));
    tag.appendChild(create("span", "chip", "キャラクター"));
    body.appendChild(tag);
    body.appendChild(create("p", "bubble", text));
    talk.appendChild(body);
    return talk;
  }

  /**
   * 「あなたの次の一歩」の濃い紺の箱を作る。
   * @param {string} text 次の一歩の文
   * @returns {HTMLElement}
   */
  function createNextStep(text) {
    var box = create("div", "next");
    box.appendChild(create("p", "next-label", NEXT_STEP_TITLE));
    box.appendChild(create("p", "next-text", text));
    var list = create("ul", "");
    NEXT_STEP_TAGS.forEach(function (tagText) { list.appendChild(create("li", "", tagText)); });
    box.appendChild(list);
    return box;
  }

  /**
   * 会議の中身を、秘書→役員3人→次の一歩の順の要素にする。
   * @param {{secretary: string, talks: Array<{id: string, text: string}>, next: string}} meeting
   * @returns {HTMLElement[]}
   */
  function createItems(meeting) {
    var items = [createTalk(root.OfficersData.SECRETARY_ID, meeting.secretary)];
    meeting.talks.forEach(function (talk) { items.push(createTalk(talk.id, talk.text)); });
    items.push(createNextStep(meeting.next));
    return items;
  }

  /**
   * 予約した表示を全部取り消す。
   */
  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  /**
   * 「…」（会議中）の吹き出しを作る。
   * @returns {HTMLElement}
   */
  function createTyping() {
    var typing = create("div", "talk secretary typing");
    typing.style.setProperty("--who", "var(--sp-secretary)");
    typing.appendChild(root.FaceView.createFace(root.OfficersData.SECRETARY_ID));
    var bubble = create("p", "bubble");
    var dots = create("span", "dots");
    dots.setAttribute("aria-label", "会議中");
    dots.appendChild(document.createElement("i"));
    dots.appendChild(document.createElement("i"));
    dots.appendChild(document.createElement("i"));
    bubble.appendChild(dots);
    typing.appendChild(bubble);
    return typing;
  }

  /**
   * 会議を順に出す。
   * @param {HTMLElement} boardElement 会議を出す入れ物
   * @param {{secretary: string, talks: Array, next: string}} meeting 会議1回分
   * @param {function(): void} onDone 全部出たとき（または全部すぐ出したとき）に呼ぶ
   */
  function play(boardElement, meeting, onDone) {
    stop();
    boardElement.textContent = "";
    var items = createItems(meeting);
    var typing = createTyping();
    items.forEach(function (item) { item.hidden = true; boardElement.appendChild(item); });
    boardElement.insertBefore(typing, boardElement.firstChild);

    items.forEach(function (item, index) {
      var timer = setTimeout(function () {
        item.hidden = false; // 先に表示してから動かす（隠れたままだと位置が決まらず、画面が動かない）
        item.classList.add("show");
        if (index === 0) {
          typing.remove();
          root.DomHelper.scrollTo(item, false); // 結果が出たら、秘書の最初の発言まで画面を動かす（AC-15）
        }
        if (index === items.length - 1) { timers = []; onDone(); }
      }, FIRST_DELAY_MS + index * STEP_MS);
      timers.push(timer);
    });
  }

  /**
   * 待たずに全部すぐ出す（画面を押したとき）。会議中でなければ何もしない。
   * @param {HTMLElement} boardElement 会議を出している入れ物
   * @param {function(): void} onDone 全部出たときに呼ぶ
   */
  function showAll(boardElement, onDone) {
    if (timers.length === 0) { return; }
    stop();
    var typing = boardElement.querySelector(".typing");
    if (typing) { typing.remove(); }
    Array.prototype.forEach.call(boardElement.children, function (child) { child.hidden = false; });
    root.DomHelper.scrollTo(boardElement.firstElementChild, true);
    onDone();
  }

  root.BoardView = { play: play, showAll: showAll, stop: stop };
})(typeof window !== "undefined" ? window : globalThis);
