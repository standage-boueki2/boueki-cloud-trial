/* 22.25 ui1（トライアル版だけ）：C43 ① の上のバーを上に止める（見た目は rd_v125ui1.css）。
   この層は <html> に印（v125t1-bar）を付けるだけ。② （html.dz）では何もしない。要素は作らない・消さない・見張らない。
   切り替え：V125TUI1.sw = false で 22.24 と同じ。直しごと V125TUI1.opt.bar = false のあと V125TUI1.apply()。エラーは V125TUI1.err。 */
(function () {
  "use strict";
  var W = window, H = document.documentElement;
  var V = W.V125TUI1 = W.V125TUI1 || {};
  if (V.__v125tui1) return;
  V.__v125tui1 = 1;
  V.v = "22.25 ui1 trial";
  V.err = V.err || [];
  if (typeof V.sw !== "boolean") V.sw = true;
  V.opt = Object.assign({ bar: true }, V.opt || {});
  var MAP = { bar: "v125t1-bar" };
  V.apply = function () {
    try {
      var dz = H.classList.contains("dz");
      Object.keys(MAP).forEach(function (k) {
        var want = !dz && V.sw !== false && V.opt[k] !== false;
        if (H.classList.contains(MAP[k]) !== want) H.classList.toggle(MAP[k], want);
      });
    } catch (e) { V.err.push("apply: " + (e && e.message || e)); }
  };
  V.apply();
  // html.dz は ② の層が読み込みの時に付ける → 念のため読み終わりにもう1回
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", V.apply); else setTimeout(V.apply, 0);
})();
