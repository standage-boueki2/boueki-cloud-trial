/* 22.26 flow（トライアル版だけ・html.dz の時は何もしない）：F23 ログインの画面に、欄の上の見出し（入力後も残る）。
   ① は入力例（placeholder）に項目名が入っていた＝入れ始めると何の欄か消える。② と同じく欄の上に「メールアドレス」「パスワード」「アクセスコード」「ご担当者名」。
   欄の中は例だけ（共通の層 V126FLOW の lgPh）。英中西も。window.V126TFLOW.sw = false（読み込む前に window.V126TFLOW = false でも）で 22.25 と同じ。 */
(function () {
  "use strict";
  const W = window, D = document, H = D.documentElement;
  if (W.V126TFLOW && W.V126TFLOW.__v126tflow) return;
  const pre = W.V126TFLOW;
  const OPT = { lbl: true };
  const V = { ver: "22.26 flow t", __v126tflow: 1, err: null, n: {}, opt: OPT };
  let SW = !(pre === false || (pre && pre.sw === false));
  if (pre && typeof pre === "object" && pre.opt) Object.keys(pre.opt).forEach((k) => { if (k in OPT) OPT[k] = !!pre.opt[k]; });
  W.V126TFLOW = V;
  const dz = () => H.classList.contains("dz");
  const on = (k) => SW !== false && !dz() && (!k || OPT[k] !== false);
  const err = (k, e) => { V.err = k + "：" + String((e && e.message) || e).slice(0, 160); };
  const cnt = (k) => { V.n[k] = (V.n[k] || 0) + 1; };
  const LI = () => { try { const l = W.V126FLOW && W.V126FLOW.lang ? W.V126FLOW.lang() : "ja"; return l === "en" ? 1 : l === "zh" ? 2 : l === "es" ? 3 : 0; } catch (e) { return 0; } };
  const LB = {
    "v65a-mail": ["メールアドレス", "Email address", "邮箱地址", "Correo electrónico"],
    "v65a-pw": ["パスワード", "Password", "密码", "Contraseña"],
    "lg-code": ["アクセスコード", "Access code", "访问码", "Código de acceso"],
    "lg-name": ["ご担当者名", "Your name", "负责人姓名", "Su nombre"],
  };
  function lbl() {
    try {
      const want = on("lbl"), i = LI();
      H.classList.toggle("v126tf-on", want);
      Object.keys(LB).forEach((id) => {
        const inp = D.getElementById(id);
        const prev = inp && inp.previousElementSibling;
        const has = !!(prev && prev.classList && prev.classList.contains("v126tf-lbl"));
        if (!inp || !inp.parentNode) return;
        if (!want) { if (has) prev.remove(); return; }
        const t = LB[id][i];
        if (has) { if (prev.textContent !== t) prev.textContent = t; return; }
        const l = D.createElement("label");
        l.className = "v126tf-lbl"; l.htmlFor = id; l.textContent = t;
        inp.parentNode.insertBefore(l, inp);
        cnt("lbl");
      });
      // 見出しを入れた後に、共通の層の入力例（メール・パスワードの欄の中の同じ名前を消す）を合わせる
      try { if (W.V126FLOW && W.V126FLOW.lgPh) W.V126FLOW.lgPh(); } catch (e) { /* 無視 */ }
    } catch (e) { err("lbl", e); }
  }
  V.lbl = lbl;
  let did = 0;
  function wrapLg() {
    try {
      if (did) return true;
      if (typeof v80admLgPaint !== "function") return false; // eslint-disable-line no-undef
      const o = v80admLgPaint; // eslint-disable-line no-undef
      const f = function () { const r = o.apply(this, arguments); try { lbl(); } catch (e) { err("lg", e); } return r; };
      Object.keys(o).forEach((k) => { try { f[k] = o[k]; } catch (e) { /* 無視 */ } });
      f.__v126tflow = 1;
      v80admLgPaint = f; // eslint-disable-line no-global-assign, no-undef
      did = 1;
      return true;
    } catch (e) { err("wrapLg", e); return false; }
  }
  Object.defineProperty(V, "sw", { configurable: true, enumerable: true, get() { return SW; }, set(v) { SW = !!v; lbl(); } });
  V.set = function (k, v) { if (k in OPT) { OPT[k] = !!v; lbl(); } };
  D.addEventListener("change", (e) => { const t = e.target; if (t && (t.id === "lang" || t.id === "lang2")) [350, 950].forEach((ms) => setTimeout(lbl, ms)); }, false);
  function pass() { wrapLg(); if (D.getElementById("lgv")) lbl(); }
  pass();
  if (D.readyState !== "complete") W.addEventListener("load", () => { pass(); setTimeout(pass, 0); setTimeout(pass, 2800); }, { once: true });
  else { setTimeout(pass, 0); setTimeout(pass, 2800); }
})();
