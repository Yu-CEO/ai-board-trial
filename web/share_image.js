/**
 * share_image.js：共有画像（1200×675）を canvas（ブラウザの中で絵を描く機能）に描く。サーバーには送らない。
 * 主な関数：drawShareImage（出た役員のidの一覧だけを受け取る）
 * 文字・並びは share_card_plan.js が決めたものだけを描く。文字は端末の文字（外のフォントは読み込まない）。
 * 色は style.css の変数をそのまま使い、画面と同じ見た目にする。使うファイル：share_save.js
 */
(function (root) {
  "use strict";

  var FONT_FAMILY = '"Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic UI","Meiryo",system-ui,sans-serif';
  // 縦位置（y）はすべて「文字の下の端（ベースライン）」か図形の上端の位置。単位はすべて px。画像の左上が原点
  // 元の絵は 1024×1024。そのうち顔の部分（左から256・上から41・512四方）を丸に入れる。画面の顔の丸（style.css の .face img）と同じ位置
  var CROP = { x: 256, y: 41, size: 512 };
  var CENTER_X_GAP = 300; // 3人の中心の間隔。3人が画像の幅に均等に並ぶため
  var FACE_CENTER_Y = 292; // 顔の丸の中心の高さ
  var FACE_RADIUS = 112; // 顔の丸の半径（直径224）
  var RING_WIDTH = 8; // 役員の色のふちの太さ
  var INITIAL_FONT_SIZE = 84; // 絵が出ないときの頭文字の大きさ
  var INITIAL_OFFSET_Y = 4; // 頭文字を丸の中心から下げる量。文字が上に寄って見えるのを直すため
  var NAME_Y = 452; // 役の名前の位置
  var ROLE_Y = 488; // やさしい説明の位置
  var NAME_FONT_SIZE = 30; // 役の名前の最初の大きさ
  var ROLE_FONT_SIZE = 22; // やさしい説明の最初の大きさ
  var NAME_MAX_WIDTH = 270; // 名札の幅の上限。隣の人の名札とぶつからないため。入らないときは文字を小さくする
  var TITLE_FONT_SIZE = 64; // 題名の大きさ。画像の中で一番大きい文字にするため
  var TITLE_Y = 120; // 題名の位置
  var TITLE_MARKER_TOP = 100; // 題名の下の蛍光ペンの線の上端
  var TITLE_MARKER_HEIGHT = 26; // 蛍光ペンの線の高さ
  var TITLE_MARKER_MARGIN = 10; // 蛍光ペンが題名の左右にはみ出す量
  var BAND_TOP = 540; // 下の夜の紺の帯の上端
  var BAND_LINE_FONT_SIZE = 38; // 帯の1文の最初の大きさ
  var BAND_LINE_MAX_WIDTH = 1080; // 帯の1文の幅の上限（画像の幅から左右60pxずつ空ける）
  var BAND_LINE_Y = 598; // 帯の1文の位置
  var BAND_URL_FONT_SIZE = 28; // ページの場所の大きさ
  var BAND_URL_Y = 644; // ページの場所の位置
  var MIN_FONT_SIZE = 16; // これより小さくしない。画像を縮めて見ても読める下限
  var FONT_STEP = 2; // 文字を小さくするときの刻み。細かすぎて何度も測るのを避けるため

  /**
   * style.css の色の変数の値を読む。
   * @param {string} name 変数名（例："--ink"）
   * @returns {string} 色
   */
  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  /**
   * 絵を読み込む。読めなくても止まらず null を返す（その役員は色の丸＋頭文字にする）。
   * @param {string} src 絵のファイル
   * @returns {Promise<?HTMLImageElement>}
   */
  function loadImage(src) {
    return new Promise(function (resolve) {
      var image = new Image();
      image.onload = function () { resolve(image); };
      image.onerror = function () { resolve(null); };
      image.src = src;
    });
  }

  /**
   * 文字が幅に入るまで、文字を小さくして設定する（「お客様代表アオイ（AI）」など長い名札のため）。
   * @param {CanvasRenderingContext2D} context 描く道具
   * @param {string} text 文字
   * @param {number} weight 太さ
   * @param {number} startSize 最初の大きさ（px）
   * @param {number} maxWidth 幅の上限（px）
   */
  function fitFont(context, text, weight, startSize, maxWidth) {
    var size = startSize;
    context.font = weight + " " + size + "px " + FONT_FAMILY;
    while (context.measureText(text).width > maxWidth && size > MIN_FONT_SIZE) {
      size = Math.max(size - FONT_STEP, MIN_FONT_SIZE);
      context.font = weight + " " + size + "px " + FONT_FAMILY;
    }
  }

  /**
   * 題名を描く（画面の見出しと同じ、下に蛍光ペンの線）。
   * @param {CanvasRenderingContext2D} context 描く道具
   * @param {Object} plan buildCardPlan の結果
   */
  function drawTitle(context, plan) {
    var centerX = plan.width / 2;
    context.font = "900 " + TITLE_FONT_SIZE + "px " + FONT_FAMILY;
    var titleWidth = context.measureText(plan.title).width;
    context.fillStyle = cssVar("--accent-soft");
    context.fillRect(centerX - titleWidth / 2 - TITLE_MARKER_MARGIN, TITLE_MARKER_TOP, titleWidth + TITLE_MARKER_MARGIN * 2, TITLE_MARKER_HEIGHT);
    context.fillStyle = cssVar("--ink");
    context.fillText(plan.title, centerX, TITLE_Y);
  }

  /**
   * 役員1人の丸い顔を描く。絵が無いときは役員の色の丸＋頭文字。
   * @param {CanvasRenderingContext2D} context 描く道具
   * @param {Object} officer 役員（buildCardPlan の officers の1人分）
   * @param {?HTMLImageElement} image 絵（無ければ null）
   * @param {number} centerX 顔の中心のx
   */
  function drawFace(context, officer, image, centerX) {
    var color = cssVar(officer.colorVar);
    var left = centerX - FACE_RADIUS;
    var top = FACE_CENTER_Y - FACE_RADIUS;
    context.save();
    context.beginPath();
    context.arc(centerX, FACE_CENTER_Y, FACE_RADIUS, 0, Math.PI * 2);
    context.clip();
    if (image) {
      context.fillStyle = cssVar("--card");
      context.fillRect(left, top, FACE_RADIUS * 2, FACE_RADIUS * 2);
      context.drawImage(image, CROP.x, CROP.y, CROP.size, CROP.size, left, top, FACE_RADIUS * 2, FACE_RADIUS * 2);
    } else {
      context.fillStyle = color;
      context.fillRect(left, top, FACE_RADIUS * 2, FACE_RADIUS * 2);
      context.fillStyle = cssVar("--card");
      context.font = "800 " + INITIAL_FONT_SIZE + "px " + FONT_FAMILY;
      context.textBaseline = "middle";
      context.fillText(officer.initial, centerX, FACE_CENTER_Y + INITIAL_OFFSET_Y);
      context.textBaseline = "alphabetic";
    }
    context.restore();
    context.lineWidth = RING_WIDTH;
    context.strokeStyle = color;
    context.beginPath();
    context.arc(centerX, FACE_CENTER_Y, FACE_RADIUS, 0, Math.PI * 2);
    context.stroke();
  }

  /**
   * 役員1人の名札（役の名前・やさしい説明）を描く。
   * @param {CanvasRenderingContext2D} context 描く道具
   * @param {Object} officer 役員
   * @param {number} centerX 中心のx
   */
  function drawNameTag(context, officer, centerX) {
    fitFont(context, officer.name, 800, NAME_FONT_SIZE, NAME_MAX_WIDTH);
    context.fillStyle = cssVar(officer.colorVar);
    context.fillText(officer.name, centerX, NAME_Y);
    fitFont(context, officer.role, 600, ROLE_FONT_SIZE, NAME_MAX_WIDTH);
    context.fillStyle = cssVar("--ink-sub");
    context.fillText(officer.role, centerX, ROLE_Y);
  }

  /**
   * 下の帯（決まった1文とページの場所）を描く。画面の「次の一歩」の箱と同じ夜の紺。
   * @param {CanvasRenderingContext2D} context 描く道具
   * @param {Object} plan buildCardPlan の結果
   */
  function drawBand(context, plan) {
    var centerX = plan.width / 2;
    context.fillStyle = cssVar("--night");
    context.fillRect(0, BAND_TOP, plan.width, plan.height - BAND_TOP);
    fitFont(context, plan.line, 800, BAND_LINE_FONT_SIZE, BAND_LINE_MAX_WIDTH);
    context.fillStyle = cssVar("--card");
    context.fillText(plan.line, centerX, BAND_LINE_Y);
    context.font = "700 " + BAND_URL_FONT_SIZE + "px " + FONT_FAMILY;
    context.fillStyle = cssVar("--accent-lite");
    context.fillText(plan.urlText, centerX, BAND_URL_Y);
  }

  /**
   * 共有画像を描く。受け取るのは出た役員のidの一覧だけ（名前・悩み・発言などは受け取らない）。
   * @param {string[]} officerIds 画面に出た役員のid
   * @returns {Promise<HTMLCanvasElement>} 描いた canvas
   */
  async function drawShareImage(officerIds) {
    var plan = root.ShareCardPlan.buildCardPlan(officerIds);
    var canvas = document.createElement("canvas");
    canvas.width = plan.width;
    canvas.height = plan.height;
    var context = canvas.getContext("2d");
    context.textAlign = "center";
    context.fillStyle = cssVar("--paper");
    context.fillRect(0, 0, plan.width, plan.height);
    drawTitle(context, plan);

    var images = await Promise.all(plan.officers.map(function (officer) { return loadImage(officer.image); }));
    var centerX = plan.width / 2;
    var positions = [centerX - CENTER_X_GAP, centerX, centerX + CENTER_X_GAP];
    plan.officers.forEach(function (officer, index) {
      drawFace(context, officer, images[index], positions[index]);
      drawNameTag(context, officer, positions[index]);
    });
    drawBand(context, plan);
    return canvas;
  }

  root.ShareImage = { drawShareImage: drawShareImage };
})(typeof window !== "undefined" ? window : globalThis);
