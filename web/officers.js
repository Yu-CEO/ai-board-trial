/**
 * officers.js：会議に出る人（秘書と役員）の名札・説明・色・絵のファイル名をまとめたデータ。
 * 主な中身：OFFICERS（id → 名前・やさしい説明・色の変数名・絵・絵が出ないときの頭文字）、
 *           SECRETARY_ID（進行役のid）、CANDIDATE_IDS（重みで選ばれる役員7人のid）
 * 使うファイル：board_view.js（吹き出しの名札と顔）・choice_form.js（最初の画面の顔の列）・tests/
 * 絵は assets/ の中（公開URLでも相対パスで読めるように）。
 */
(function (root) {
  "use strict";

  var IMAGE_DIR = "assets/";
  var SECRETARY_ID = "secretary";

  // 名札は「役の名前＋やさしい説明」。専門用語を画面に出さないため（AC-18）
  var OFFICERS = {
    secretary: { name: "秘書", role: "進行役", colorVar: "--sp-secretary", image: IMAGE_DIR + "pose_decide_closed_t.png", initial: "秘" },
    cmo: { name: "CMO", role: "広める作戦", colorVar: "--sp-cmo", image: IMAGE_DIR + "cmo_point_t.png", initial: "広" },
    producer: { name: "プロデューサー", role: "続ける物語", colorVar: "--sp-producer", image: IMAGE_DIR + "producer_point_t.png", initial: "P" },
    brand: { name: "ブランドディレクター", role: "見た目・気分", colorVar: "--sp-brand", image: IMAGE_DIR + "brand_point_t.png", initial: "B" },
    cfo: { name: "CFO", role: "お金と時間の計算", colorVar: "--sp-cfo", image: IMAGE_DIR + "cfo_point_t.png", initial: "財" },
    cto: { name: "CTO", role: "しくみ・時短", colorVar: "--sp-cto", image: IMAGE_DIR + "cto_point_t.png", initial: "技" },
    ciso: { name: "CISO", role: "守り・無理の確認", colorVar: "--sp-ciso", image: IMAGE_DIR + "ciso_point_t.png", initial: "守" },
    aoi: { name: "お客様代表アオイ（AI）", role: "本音を言う係", colorVar: "--sp-aoi", image: IMAGE_DIR + "aoi_point_t.png", initial: "ア" }
  };

  // 重みで選ばれる役員7人（秘書は毎回出るので入れない）
  var CANDIDATE_IDS = ["cmo", "producer", "brand", "cfo", "cto", "ciso", "aoi"];

  var api = { OFFICERS: OFFICERS, SECRETARY_ID: SECRETARY_ID, CANDIDATE_IDS: CANDIDATE_IDS };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.OfficersData = api; }
})(typeof window !== "undefined" ? window : globalThis);
