/* 22.27 ui（トライアル版だけ・dz6 の js から gen_t.py で作る）：qa-30 ホームと相談の画面以外の上の段を低く。見た目は rd_v127ui.css〔v127t〕。
   最上位 window.V127TUI（印 __v127tui）。V127TUI.sw = false／V127TUI.opt.top = false のあと V127TUI.apply() で 22.26 と同じ。
   いつ動くか：画面を描いた後（RDX.after）と、幅を変えた時（0.2秒後に1回）だけ。測らない（印を付けるだけ）。 */
(function () {
  "use strict";
  const W = window, H = document.documentElement;
  if (W.V127TUI === false) return;
  const V = (W.V127TUI = Object.assign({ v: "22.27 v127t ui" }, W.V127TUI && typeof W.V127TUI === "object" ? W.V127TUI : {}));
  if (V.__v127tui) return;
  V.__v127tui = 1; V.err = null; V.n = V.n || {};
  if (V.sw == null) V.sw = true;
  V.opt = Object.assign({ top: true }, V.opt || {});
  const key = () => { try { return W.RDX && W.RDX.curKey ? W.RDX.curKey() : ""; } catch (e) { return ""; } };
  const sp = () => H.classList.contains("v110sp") || H.classList.contains("v110-sp");
  let last = null;
  V.apply = function () {
    try {
      const k = key(), f = V.sw !== false && V.opt.top !== false && !H.classList.contains("dz") && W.innerWidth >= 960 && !sp() && !!k && k !== "dash:home" && k !== "ai" && !!document.getElementById("rdjny");
      if (f === last && H.classList.contains("v127tu-top") === f) return;
      last = f; H.classList.toggle("v127tu-top", f); V.n.tog = (V.n.tog || 0) + 1;
    } catch (e) { V.err = String((e && e.message) || e); }
  };
  // 印は、描き直しの前に付ける（後の層が高さを測る時に、もう低い形になっているように）
  try { const R = W.RDX; if (R && typeof R.after === "function" && !R.after.__v127tui) { const a0 = R.after; const f = function () { V.apply(); return a0.apply(this, arguments); }; Object.keys(a0).forEach((k) => { f[k] = a0[k]; }); f.__v127tui = 1; R.after = f; } } catch (e) { V.err = String(e); }
  let t = 0; W.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(V.apply, 200); }, { passive: true });
  V.apply();
})();
