/**
 * share_save.js：「画像を保存」ボタンの動き（画像を作る → ダウンロード、または「長押しで保存できます」の画面）。
 * 主な関数：init（ボタンの動きを登録）
 * パソコン・Androidは PNG をダウンロード。iPhone・iPad は最初から長押しで保存する画面を出す。
 * 画像は外に送らず、ブラウザの中だけで作る。押しても計測は送らない。
 * 使うファイル：app.js。画像を描くのは share_image.js、載せる文字は share_card_plan.js。
 */
(function (root) {
  "use strict";

  var REVOKE_DELAY_MS = 1000; // ダウンロードを始めたあと、一時的なURLを片付けるまでの時間（すぐ消すと保存に失敗する端末があるため）
  var SAVED_MESSAGE = "画像を保存しました";
  var LABEL_NORMAL = "画像を保存";
  var LABEL_BUSY = "画像を作っています…";

  var getOfficerIds = function () { return []; }; // 画面に出た役員のidを返す関数（init で渡される）
  var showToast = function () {}; // 短いお知らせを出す関数（init で渡される）

  /**
   * id から部品を探す。
   * @param {string} id 部品のid
   * @returns {HTMLElement}
   */
  function byId(id) { return document.getElementById(id); }

  /**
   * 「画像を作っています…」の状態にする／戻す（二度押しを防ぐ）。
   * @param {boolean} busy 作っている途中なら true
   */
  function setBusy(busy) {
    byId("save-img").setAttribute("aria-busy", busy ? "true" : "false");
    byId("save-label").textContent = busy ? LABEL_BUSY : LABEL_NORMAL;
  }

  /**
   * 画像を作れなかったときの赤字を出す／消す。会議の画面はそのまま。
   * @param {boolean} visible 出すなら true
   */
  function setError(visible) {
    byId("share-err").hidden = !visible;
  }

  /**
   * 「長押しで保存できます」の画面を閉じる。
   */
  function closeSheet() {
    byId("sheet").hidden = true;
    byId("sheet-img").textContent = "";
    byId("save-img").focus({ preventScroll: true });
  }

  /**
   * 「長押しで保存できます」の画面に画像を出す。
   * @param {HTMLCanvasElement} canvas 描いた画像
   */
  function openSheet(canvas) {
    var box = byId("sheet-img");
    box.textContent = "";
    var image = new Image();
    image.src = canvas.toDataURL("image/png");
    image.alt = "会議に出た役員3人の画像";
    box.appendChild(image);
    byId("sheet").hidden = false;
    byId("sheet-close").focus({ preventScroll: true });
  }

  /**
   * PNG をダウンロードする。
   * @param {HTMLCanvasElement} canvas 描いた画像
   * @param {string} fileName 保存するファイル名
   */
  function download(canvas, fileName) {
    canvas.toBlob(function (blob) {
      if (!blob) { setError(true); return; }
      var link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(link.href); }, REVOKE_DELAY_MS);
      showToast(SAVED_MESSAGE);
    }, "image/png");
  }

  /**
   * 「画像を保存」が押されたとき。画像を作って、ダウンロードか長押しの画面にする。
   * 失敗してもエラーの1文を出すだけで、会議・ほかのボタンは動き続ける。
   */
  async function handleSave() {
    if (byId("save-img").getAttribute("aria-busy") === "true") { return; }
    setError(false);
    setBusy(true);
    try {
      var canvas = await root.ShareImage.drawShareImage(getOfficerIds());
      var device = { userAgent: navigator.userAgent, platform: navigator.platform, maxTouchPoints: navigator.maxTouchPoints };
      if (root.ShareCardPlan.needsLongPressSheet(device)) { openSheet(canvas); }
      else { download(canvas, root.ShareCardPlan.CARD_FILE_NAME); }
    } catch (error) {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  /**
   * ボタンと「長押しで保存」の画面の動きを登録する。
   * @param {function(): string[]} idsGetter 画面に出た役員のidを返す関数
   * @param {function(string): void} toastShower 短いお知らせを出す関数
   */
  function init(idsGetter, toastShower) {
    getOfficerIds = idsGetter;
    showToast = toastShower;
    byId("save-img").addEventListener("click", handleSave);
    byId("sheet-close").addEventListener("click", closeSheet);
    byId("sheet").addEventListener("click", function (event) { if (event.target.id === "sheet") { closeSheet(); } });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !byId("sheet").hidden) { closeSheet(); }
    });
  }

  root.ShareSave = { init: init, closeSheet: closeSheet };
})(typeof window !== "undefined" ? window : globalThis);
