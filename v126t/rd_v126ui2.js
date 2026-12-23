/* 22.26 ui2（トライアル版①だけ・html.dz の時は何もしない）：F53 の続き「入力欄が1画面目に入るところまで」（12/21 大森さん）。
   ① の相談の画面（key ai・PC 幅 960px 以上）では、入力欄（#aiq・質問する）が 1440×960 で 2,255〜2,412px（1画面目の 1,452px 下）。
   ① の形はできるだけ今のまま：上の帯（会社・商品・7段・今日の1手）と提案の箱・ほかの札は変えない。
   直し：相談の欄（入力欄の入った #well の直下の札）を「AI商社マンに相談」の見出しのすぐ下へ（② の F53 と同じ）。
         その中で入力欄を相談の切り替え（専用・全社版・Web検索・エンジン）のすぐ下へ（CSS の order。中の部品は動かさない）。見た目は rd_v126ui2.css（v126t）。
   提案の箱（7つの丸）・目標と道筋・サービスの提案・商品の要点・使い方・任せる範囲は、相談の欄の下に今の順のまま（消さない・畳まない）。
   #well の直下を動かすのは仕上げ（RDX.after）の中だけ。常時の見張り・1秒より細かいタイマーは作らない。
   最上位 window.V126TUI2（印 __v126tui2）。切り替え：V126TUI2.sw=false で 22.25 と同じ（次の仕上げで元の場所へ）。V126TUI2.opt.inp=false でこの直しだけ外す。 */
(function () {
  "use strict";
  var W = window, Dc = document, H = Dc.documentElement;
  if (W.V126TUI2 === false) return;
  var V = W.V126TUI2 = W.V126TUI2 && typeof W.V126TUI2 === "object" ? W.V126TUI2 : {};
  if (V.__v126tui2) return;
  V.__v126tui2 = 1;
  V.v = "22.26 v126t ui2";
  V.err = V.err || [];
  V.n = V.n || {};
  if (typeof V.sw !== "boolean") V.sw = true;
  V.opt = Object.assign({ inp: true, qr: false, lowh: true, bar: true }, V.opt || {}); // qr：会社・商品の段の「?」だけの行を右上へ（① は 12/22 に外した＝商品の選ぶ欄の幅が他の層の1秒後の描き直しで変わり、重なる時があった。入力欄は qr なしで 1024×768 に入る）
  function err(n, e) { V.err.push(n + ": " + (e && e.message || e)); if (V.err.length > 40) V.err.shift(); }
  function cnt(n) { V.n[n] = (V.n[n] || 0) + 1; }
  function dz() { return H.classList.contains("dz"); }
  function on(k) { return V.sw !== false && !dz() && V.opt[k] !== false; }
  function tog(c, w) { if (H.classList.contains(c) !== !!w) H.classList.toggle(c, !!w); }
  function curKey() { try { return W.RDX && RDX.curKey ? RDX.curKey() : ""; } catch (e) { return ""; } }
  function sp() { return H.classList.contains("v110sp") || H.classList.contains("v110-sp"); }
  function pc() { return W.innerWidth >= 960 && !sp(); }
  function aiPage() { return curKey() === "ai" && pc(); }
  // 幅 960px 未満の PC の表示（タブレットの縦・横向きのスマホ・390 の「パソコンの画面で見る」）の相談の画面。スマホ専用の画面は入らない
  function aiNarrow() { return curKey() === "ai" && !sp() && W.innerWidth < 960; }
  // 低い画面の相談の画面（v126 の共通の層が見出しと入力欄を上へ置いた時・html.v126u2-low）。この時は「? 説明」を見出しの行へ動かさない（札のすぐ上のまま）
  function low() { return H.classList.contains("v126u2-low"); }
  var G2 = "data-v126tu2-g2", CG = "data-v126tu2-cg", CV = "data-v126tu2-cv";
  var back = null;
  function mark(g2, card) {
    try {
      Array.prototype.forEach.call(Dc.querySelectorAll("[" + CG + "]"), function (e) { if (e !== g2) e.removeAttribute(CG); });
      Array.prototype.forEach.call(Dc.querySelectorAll("[" + CV + "]"), function (e) { if (e !== card) e.removeAttribute(CV); });
      // 幅 820px 以下は土台（v16fAiPage）が入力欄と質問の例を .aistick に入れる
      if (card && !card.querySelector(":scope > .composer, :scope > .aistick > .composer")) card = null;
      if (g2 && !g2.hasAttribute(CG)) g2.setAttribute(CG, "1");
      if (card && !card.hasAttribute(CV)) card.setAttribute(CV, "1");
    } catch (e) { err("mark", e); }
  }
  function raise() {
    try {
      var well = Dc.getElementById("well");
      var want = on("inp") && (aiPage() || aiNarrow());
      if (!well) { tog("v126tu2-iq", false); tog("v126tu2-iqn", false); return; }
      var kids = Array.prototype.slice.call(well.children);
      var q = Dc.getElementById("aiq");
      var g2 = q ? kids.filter(function (c) { return c.contains(q); })[0] : null;
      var moved = kids.filter(function (c) { return c.hasAttribute(G2); })[0];
      mark(want ? g2 : null, want && q ? q.closest(".c") : null);
      tog("v126tu2-iq", want && aiPage() && !!Dc.querySelector("[" + CV + "]"));
      tog("v126tu2-iqn", want && aiNarrow() && !!Dc.querySelector("[" + CV + "]"));
      if (!want) {
        if (moved) {
          if (back && back.parentNode === well) well.insertBefore(moved, back); else well.appendChild(moved);
          moved.removeAttribute(G2); back = null; cnt("unraise");
        }
        return;
      }
      if (!g2) return;
      var hero = kids.filter(function (c) { return c.classList.contains("rd-hero"); })[0];
      if (!hero) return;
      var hi = kids.indexOf(hero), gi = kids.indexOf(g2);
      if (gi < hi) return;
      var between = kids.slice(hi + 1, gi).filter(function (c) { return c.getClientRects().length && c.getBoundingClientRect().height > 0; });
      if (!between.length) return;
      if (!g2.hasAttribute(G2)) { back = g2.nextElementSibling; g2.setAttribute(G2, "1"); }
      well.insertBefore(g2, hero.nextSibling);
      cnt("raise");
    } catch (e) { err("raise", e); }
  }
  var QCLS = "v126tu2-qr";
  // 上の帯の会社・商品の段：幅が狭く「？」（.k-jny-tools）だけが1行になった時（相談の画面だけ）、その「？」を段の右上の空いた所へ（1行分 約40px 低く）。
  // 置いた後に会社・商品・前提・成長度のどれかと重なるなら置かない（今の形のまま）。#rdjny は #well の外。測るのは描いた後・押した後・幅を変えた後だけ。
  function leafs(hd, tl) {
    var a = [];
    Array.prototype.forEach.call(hd.children, function (c) {
      if (c === tl || !c.getClientRects().length) return;
      if (c.classList.contains("k-jny-prod")) Array.prototype.forEach.call(c.children, function (x) { if (x.getClientRects().length && x.getBoundingClientRect().width > 1) a.push(x); });
      else if (c.getBoundingClientRect().width > 1) a.push(c);
      // 箱からはみ出して描かれる選ぶ欄・ボタン（幅の狭い箱の中の <select> など）も別に測る
      if (c !== tl && !(tl && c.contains(tl))) Array.prototype.forEach.call(c.querySelectorAll("select, button, a[href], input"), function (x) { if (x.getClientRects().length && x.getBoundingClientRect().width > 1 && a.indexOf(x) < 0) a.push(x); });
    });
    return a;
  }
  function qtr(want) {
    try {
      var hd = Dc.querySelector("#rdjny .k-jny-hd"), tl = hd && hd.querySelector(":scope > .k-jny-tools");
      if (!want || !tl) { tog(QCLS, false); return; }
      if (H.classList.contains(QCLS)) tog(QCLS, false);
      var tr = tl.getBoundingClientRect();
      if (!(tr.height > 0)) return;
      var lf = leafs(hd, tl);
      var alone = !lf.some(function (c) { var r = c.getBoundingClientRect(); return r.bottom > tr.top + 2 && r.top < tr.bottom - 2; });
      if (!alone) return;
      tog(QCLS, true);
      var t2 = tl.getBoundingClientRect();
      var hit = lf.some(function (c) { var r = c.getBoundingClientRect(); return r.left < t2.right + 4 && t2.left - 4 < r.right && r.top < t2.bottom && t2.top < r.bottom; });
      if (hit) { tog(QCLS, false); cnt("qtrHit"); } else cnt("qtr");
    } catch (e) { err("qtr", e); }
  }

  // 「? 説明」の行（相談の欄の説明・g2 の先頭の .k-qline）を、見出し「AI商社マンに相談」の行の右の端へ（1行分 約24px 上がる）。
  // 相談の画面（PC）だけ。測って置き、見出しの文字・絵・？と重なる時・入力欄が上がらない時は元のまま（印 html.v126tu2-qlh）。
  var LCLS = "v126tu2-qlh";
  function qlh(want) {
    try {
      var well = Dc.getElementById("well"), g2 = well && well.querySelector(":scope > [" + CG + "]"), hero = well && well.querySelector(":scope > .rd-hero");
      var ql = g2 && g2.querySelector(":scope > .k-qline:first-child"), q = Dc.getElementById("aiq");
      if (!want || !g2 || !hero || !ql || !q) { tog(LCLS, false); return; }
      if (H.classList.contains(LCLS)) tog(LCLS, false);
      if (!ql.getClientRects().length) return;
      // 「? 説明」を外した時に上がるかは、すぐ後ろの札（入力欄の入った札）の位置で見る（入力欄は幅 820 以下で .aistick に入って画面の下に止まる〔sticky〕ことがあり、
      // 画面を動かした所で測ると上がらないように見えて、回した後などに「?」が札の上に戻っていた）
      var rf = ql.nextElementSibling; while (rf && !rf.getClientRects().length) rf = rf.nextElementSibling; if (!rf) rf = q;
      var hr = hero.getBoundingClientRect(), gr = g2.getBoundingClientRect(), r0 = ql.getBoundingClientRect(), q0 = rf.getBoundingClientRect().top;
      if (!(hr.height > 0) || !(r0.height > 0)) return;
      var top = Math.round(hr.top + hr.height / 2 - r0.height / 2 - gr.top);
      H.style.setProperty("--v126tu2-qlt", top + "px");
      tog(LCLS, true);
      var r1 = ql.getBoundingClientRect(), bad = r1.right > W.innerWidth - 2 || r1.left < hr.left;
      Array.prototype.forEach.call(hero.querySelectorAll("h1, h2, .rd-bot, button, a, .k-q, img, svg"), function (e) {
        if (bad || !e.getClientRects().length) return; var r = e.getBoundingClientRect(); if (r.width < 1) return;
        if (r.left < r1.right + 8 && r1.left - 8 < r.right && r.top < r1.bottom && r1.top < r.bottom) bad = true;
      });
      if (!bad && !(rf.getBoundingClientRect().top < q0 - 8)) bad = true;
      if (bad) { tog(LCLS, false); cnt("qlhNo"); } else cnt("qlh");
    } catch (e) { err("qlh", e); }
  }

  function light() { try { tog("v126tu2-bar", on("bar")); tog("v126tu2-iq", on("inp") && aiPage() && !!Dc.querySelector("[" + CV + "]")); tog("v126tu2-iqn", on("inp") && aiNarrow() && !!Dc.querySelector("[" + CV + "]")); qtr(on("inp") && on("qr") && aiPage()); qlhL(); } catch (e) { err("light", e); } }
  // 低い画面の形の間は「? 説明」の印をそのままにする（CSS の :not(.v126u2-low) で効かない。共通の層がふつうの並びを測る時に、動かした形で測れるように）
  function qlhL() { var w = on("inp") && (aiPage() || aiNarrow()); if (!low()) qlh(w); else if (!w) tog(LCLS, false); }
  function hookAfter() {
    var R = W.RDX;
    if (!R || typeof R.after !== "function") return false;
    if (R.after.__v126tui2) return true;
    var o = R.after;
    var f = function () { var r = o.apply(this, arguments); try { tog("v126tu2-bar", on("bar")); if (!dz()) { raise(); qtr(on("inp") && on("qr") && aiPage()); qlhL(); soon(); } } catch (e) { err("after", e); } return r; };
    Object.keys(o).forEach(function (k) { if (!(k in f)) { try { f[k] = o[k]; } catch (e) { /* 無視 */ } } });
    f.__v126tui2 = 1; f.__v126tui2orig = o;
    R.after = f;
    return true;
  }
  // 描いた後・押した後に 0.4 秒・1.2 秒の1回ずつ（上の帯は描き直しで幅が変わるので）。#well は動かさない
  var tm = [];
  function soon() { tm.forEach(function (x) { clearTimeout(x); }); tm = [400, 1200, 2200].map(function (ms) { return setTimeout(function () { if (!dz()) light(); }, ms); }); }
  Dc.addEventListener("click", function () { try { if (!dz() && aiPage()) soon(); } catch (e) { err("click", e); } }, true);
  if (!hookAfter()) { try { W.addEventListener("load", function () { hookAfter(); light(); }, { once: true }); } catch (e) { /* 無視 */ } }
  var rzT = 0;
  W.addEventListener("resize", function () { if (rzT || dz()) return; rzT = setTimeout(function () { rzT = 0; light(); }, 250); });
  function redraw() { light(); try { if (W.RDX && RDX.goKey && curKey()) RDX.goKey(curKey()); } catch (e) { err("redraw", e); } }
  V.apply = redraw;
  V.relight = function () { try { if (!dz()) light(); } catch (e) { err("relight", e); } };
  V.on = function () { V.sw = true; redraw(); };
  V.off = function () { V.sw = false; redraw(); };
})();
