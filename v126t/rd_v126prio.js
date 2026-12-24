/* 貿易クラウドAI商社マン 22.26 prio：トライアル版（①）だけ（html.dz の時は何もしない）
   F35（Muse M5.1）：AI の画面などで、上の帯の STEP 02（展開国）に「0%」が残って見え、表示が古いと受け取られた。
     22.25 で確かめたこと：国を確定すると帯はその場で 100%（済み）になる（① ② とも・AI の画面の「この3か国で確定」も同じ）。数そのものは古くない。
     「古く見える」元：販売先国が未確定の間も、帯の上に「前提（仮）香港・FOB 横浜」、AI の提案に「02 26」が並び、その横の「0%」が
       “何もしていない／前の状態のまま” に読める（22.19 の P1〔前提と 0% の食い違い〕の残り）。
     直し：STEP 02 が 0%（販売先国が未確定）の間は、帯の STEP 02 の「0%」を「未確定」に言い換える（文字を足さず置き換え。
       22.19 jny が STEP 03 を「国の確定待ち」と書く形と同じ言い方の組。読み上げにも「0%」を残さない）。確定すると 22.25 のまま 100%・済み。
     刷新版（②）は AI の画面の「0% と 26」を ui2 の F53（単位を補う）が受け持つので、ここでは触らない。
   いつ：RDX.after の後に1回＋0.45秒後・押した 0.9秒後。常時の見張りはしない。同じ中身なら触らない。
   切り替え：読み込む前に window.V126TPRIO = false で入れない。V126TPRIO.sw=false で 22.25 と同じ。V126TPRIO.opt.s2=false でこの言い換えだけ外す。 */
(function () {
  "use strict";
  const W = window, Dc = document, H = Dc.documentElement;
  if (W.V126TPRIO === false) return;
  const V = (W.V126TPRIO = Object.assign({ ver: "22.26 v126t prio" }, W.V126TPRIO && typeof W.V126TPRIO === "object" ? W.V126TPRIO : {}));
  if (V.__v126prio) return;
  V.__v126prio = 1;
  if (V.sw == null) V.sw = true;
  V.opt = Object.assign({ s2: true }, V.opt || {});
  V.err = null; V.n = {};
  const err = (w, e) => { V.err = w + "：" + String((e && e.message) || e).slice(0, 200); };
  const cnt = (k) => { V.n[k] = (V.n[k] || 0) + 1; };
  const dz = () => H.classList.contains("dz");
  const on = (k) => !dz() && V.sw !== false && (!k || V.opt[k] !== false);
  const lang = () => { try { const s = Dc.getElementById("lang"); const v = String((s && s.value) || "ja"); return /^en/.test(v) ? 1 : /^zh/.test(v) ? 2 : /^es/.test(v) ? 3 : 0; } catch (e) { return 0; } };
  const M = function () { const a = arguments; return a[lang()] || a[0]; };
  // STEP 02 の％（22.13 num と同じ元）。販売先国の確定の有無（ctyStore の chosen）も見る
  function s2pct() {
    try { if (W.V113NUM && typeof W.V113NUM.step === "function") { const n = W.V113NUM.step(2); return n == null ? null : Math.round(+n); } } catch (e) { err("pct", e); }
    return null;
  }
  function post() {
    const b = Dc.querySelector('#rdjny .k-jny-st[data-jnys="1"]');
    if (!b) return;
    const pc = b.querySelector(".k-jny-pc");
    if (!pc) return;
    const p = on("s2") ? s2pct() : null;
    const was = pc.getAttribute("data-v126tprio") === "s2";
    const want = p === 0 && (was || /^\s*0\s*%/.test(pc.textContent || ""));
    if (want) {
      const t = M("未確定", "Not set", "未确定", "Sin definir");
      if (pc.textContent !== t) { pc.textContent = t; cnt("s2"); }
      pc.setAttribute("data-v126tprio", "s2");
      return;
    }
    // 外した時・％が 0 でなくなった時：帯の作り直しで元に戻る（ここで数を作り直さない）。sw=false の時だけ、帯を描き直してもらう
    if (was && !on("s2")) {
      pc.removeAttribute("data-v126tprio");
      try { if (typeof W.render === "function") W.render(); } catch (e) { err("undo", e); }
    }
  }
  V.post = post;
  let t1 = 0, t2 = 0;
  const later = (ms, slot) => { if (slot === 1) { clearTimeout(t1); t1 = setTimeout(() => { t1 = 0; try { post(); } catch (e) { err("later", e); } }, ms); } else { clearTimeout(t2); t2 = setTimeout(() => { t2 = 0; try { post(); } catch (e) { err("later2", e); } }, ms); } };
  function hookAfter() {
    const R = W.RDX;
    if (!R || typeof R.after !== "function") return false;
    if (R.after.__v126tprio) return true;
    const o = R.after;
    const f = function () { const r = o.apply(this, arguments); try { if (!dz()) { post(); later(450, 1); } } catch (e) { err("after", e); } return r; };
    Object.keys(o).forEach((k) => { if (!(k in f)) { try { f[k] = o[k]; } catch (e) { /* 無視 */ } } });
    f.__v126tprio = 1; f.__v126torig = o;
    R.after = f;
    return true;
  }
  if (!hookAfter()) { try { W.addEventListener("load", () => { hookAfter(); }, { once: true }); } catch (e) { /* 無視 */ } }
  Dc.addEventListener("click", () => { if (!dz()) later(900, 2); }, true);
  try { if (!dz()) post(); } catch (e) { err("post0", e); }
})();
