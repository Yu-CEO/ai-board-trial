/**
 * face_view.js：役員の顔（丸く切り抜いた絵）を作る。
 * 主な関数：createFace
 * 絵が読み込めないときは、役員の色の丸と頭文字に切り替える（絵が無くても会議が読める）。
 * 使うファイル：choice_form.js（顔の列）・board_view.js（吹き出しの横）
 */
(function (root) {
  "use strict";

  var create = root.DomHelper.create;

  /**
   * 顔の丸を作る。
   * @param {string} officerId 役員のid（officers.js のキー）
   * @returns {HTMLElement} 顔の要素（絵が出ないときは頭文字に切り替わる）
   */
  function createFace(officerId) {
    var officer = root.OfficersData.OFFICERS[officerId];
    var face = create("span", "face " + officerId);
    face.style.setProperty("--who", "var(" + officer.colorVar + ")");

    var image = document.createElement("img");
    image.src = officer.image;
    image.alt = "";
    image.loading = "lazy";
    image.addEventListener("error", function () { face.classList.add("noimg"); });

    face.appendChild(image);
    face.appendChild(create("b", "", officer.initial));
    return face;
  }

  root.FaceView = { createFace: createFace };
})(typeof window !== "undefined" ? window : globalThis);
