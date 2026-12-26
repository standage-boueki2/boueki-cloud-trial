// 記入表・規格書（番号・区分・記入例・検査方法・根拠などの列がある物）を、ファイルのまま登録の関数に通す（引数：アプリ）。AI なし。資料は mkform.py が data/form/ に作る（全部、作り物）
//  a いろいろな形 63・b 意地の悪い形 25・c セルの結合・化粧品・記入例の列に書いた用紙 13：正しい値と比べる
//  d 見出しと答えの書き方 71（必須の印・説明の列・前回の回答・社内の欄・日本語と英語・番号の付いた見出し・選ぶ欄・見出しに書いた単位など）
//  f・h くじで形を変えた記入表 300通りずつ：1つだけの欄の値・記入例や検査方法の言葉が残らないか（成分の表の選び方の違いは、数だけ出す）
//  n 普通の資料 300通り：この直しあり・なしで、成分・価格の表のほかの値が変わらないか
//  いくつもの資料を一度に・登録済みの商品に足す・貼った文
// OUT=<フォルダ> を付けると、出た値を書き出す
const L = require("./lib.js"), fs = require("fs"), path = require("path"), D = path.join(__dirname, "data", "form") + "/";
const J = (v) => JSON.stringify(v === undefined ? null : v), F1 = ["co", "item", "cat", "origin", "shelf", "store", "moq", "lead", "cert", "msrp", "vol", "price", "al", "comp"], SP = J(["アレルゲン：なし", "はちみつ（国産）", "柚子果汁"]), CP = ["原材料名：はちみつ（国産）、柚子果汁", "アレルゲン：なし"];
const LEFT = ["100ml", "中国・韓国", "ドラッグ", "不可", "香港", "フランス", "60日", "上海", "〇〇", "みかん", "愛媛", "有機JAS", "200ml", "フェノキシ", "BG", "さくら", "（未記入）"];
const EXW = ["〇〇", "Example", "みかん", "Orange", "そば・落花生", "6か月", "冷凍", "999箱", "99日", "有機JAS", "9,999", "8,888", "愛媛", "（未記入）"], SDW = ["目で見る", "書類で確認", "ELISA", "保存試験", "配合表", "見積書", "登記の名前", "山田", "佐藤", "鈴木", "確認ずみ", "年1回", "毎回", "ロットごと", "分かる範囲", "正式な名前", "社内で確認", "2026/12", "証明書あり", "証明書なし", "example.com", "お願いします", "有・無", "見ました", "確認済み", "対応中", "まえの値", "書類の写し", "規制の確認", "書いてください", "必須", "任意", "☑", "☐"];
const body = (r) => { const o = Object.assign({}, r); ["src", "ms", "errs"].forEach((k) => delete o[k]); return J(o); };
/* 正しい値と違う所 */
function exact(r, w) {
  if (J(r.comp) === SP) r = Object.assign({}, r, { comp: CP });
  const o = F1.filter((k) => k in w && w[k] !== null && J(r[k]) !== J(w[k])).map((k) => k + "：" + J(r[k]).slice(0, 160) + " ← 正しい " + J(w[k]).slice(0, 120));
  if (w.noex) { const h = LEFT.filter((x) => body(r).includes(x)); if (h.length) o.push("記入例が残る：" + h.join("・")); }
  if (w.inci && J(Object.keys((r.attrs || {}).inci || {})) !== J(w.inci)) o.push("全成分：" + J((r.attrs || {}).inci).slice(0, 160));
  if (r.pend.length) o.push("確認待ち：" + r.pend.slice(0, 5)); if (r.errs.length) o.push("エラー：" + r.errs); return o;
}
/* くじの記入表：[誤り, 成分の表の選び方の違い] */
function loose(r, w) {
  const o = [], T = new Set(w._tab), t = body(r), c = r.comp.join("／"), P = J(r.price); let pickd = 0;
  ["co", "item", "shelf", "store", "moq", "lead", "cert", "msrp", "origin", "coEn", "itemEn"].forEach((k) => { if (r[k] !== w[k] && !(k === "shelf" && w._cat !== "食品" && !r[k])) o.push(k + "：" + r[k] + " ← 正しい " + w[k]); });
  if (r.al !== w._al) o.push("アレルゲン：" + r.al + " ← 正しい " + w._al);
  if (!T.has("数量別の単価") && (w._price ? !P.includes(w._price) : r.price.length)) o.push("価格：" + P.slice(0, 120) + " ← 正しい " + w._price);
  [["記入例", EXW], ["備考など", SDW]].forEach(([n, W]) => { const h = W.filter((x) => t.includes(x)); if (h.length) o.push(n + "が残る：" + h.join("・")); });
  if (r.pend.length) o.push("確認待ち：" + r.pend.slice(0, 5)); if (r.errs.length) o.push("エラー：" + r.errs);
  const S = ["配合", "栄養成分", "材質"].filter((k) => T.has(k)); if (w._comp && !S.length && !c.includes(w._comp.split("、")[0])) pickd = 1; if (S.length === 1 && ((S[0] === "配合" && !c.includes("95%")) || (S[0] === "栄養成分" && !c.includes("329")))) pickd = 1;
  return [o, pickd];
}
(async () => {
  if (!fs.existsSync(D + "h/want.json")) require("child_process").execFileSync("python3", [path.join(__dirname, "mkform.py")]);
  const s = await L.serve(process.argv[2]), { b, p, log } = await L.open(s.url, {}); let bad = 0; const t0 = Date.now(), b64 = (d, n) => fs.readFileSync(D + d + "/" + n).toString("base64"), ALL = {};
  await p.evaluate(() => {
    LLM.on = false; LLM.act.anthropic = false; const U = (x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0)), T = (R) => (R || []).map((r) => r.map((v) => String(v == null ? "" : v)));
    window.__see = (t) => ({ co: t.co || "", item: t.item || "", cat: t.cat || "", origin: t.origin || "", shelf: t.shelf || "", store: t.store || "", moq: t.moq || "", lead: t.lead || "", cert: t.cert || "", msrp: t.msrp || "", term: t.term || "", pay: t.pay || "", pol: t.pol || "", ctn: t.ctn || "", coEn: t.coEn || "", itemEn: t.itemEn || "", hs: t.hs || "", targets: t.targets || [], vol: ((t.v68attrs || {}).vol) || "", price: T(t.priceRows).map((r) => r.filter(Boolean)), al: (t.allergens || []).length ? t.allergens.join("・") : t.allergenNone ? "なし" : "", comp: T(t.compRows).map((r) => r.filter(Boolean).join("：")), pcols: (t.priceCols || []).join("｜"), ccols: (t.compCols || []).join("｜"), str: (t.strengths || []).map((x) => x.join("：")), dims: T(t.dimRows).map((r) => r.join("｜")), pend: ((t._pend || {}).prods || []).map((x) => x.name), attrs: t.v68attrs || {}, errs: IMP25.errs.slice() });
    window.__reg = async (files, how) => {
      IMP25.errs.length = 0; TENS.length = 0; TEN = null; const a = performance.now(); let t = {}, e0 = "";
      try { t = how === "many" ? await entriesToTenant(files.map(([n, x]) => ({ name: n, u8: U(x) })), files.length + "件の資料") : how === "text" ? await textToTenant(files[0][1], "貼った文") : await fileToTenant(new File([U(files[0][1])], files[0][0])); } catch (e) { e0 = String(e && e.message).slice(0, 200); }
      const ms = Math.round(performance.now() - a);
      try { TENS.push(t); TEN = t; scoreOf(t); v54upldFromSources(t); v68pAbsorb(t); if (how === "add") { FILL = { on: true, log: [], cur: null, sel: [] }; await fillAttach(new File([U(files[1][1])], files[1][0])); v54upldFromSources(t); v68pAbsorb(t); } } catch (e) { e0 += " 後 " + String(e && e.message).slice(0, 200); }
      const r = __see(t); r.ms = ms; if (e0) r.errs.push(e0); TENS.length = 0; TEN = null; return r;
    };
  });
  const reg = (files, how) => p.evaluate(([f, h]) => __reg(f, h), [files, how || ""]), want = (d) => JSON.parse(fs.readFileSync(D + d + "/want.json", "utf8")), say = (ok, t, E) => { if (!ok) bad++; console.log((ok ? "○ " : "× ") + t + (E && E.length ? "\n   " + E.slice(0, 12).join("\n   ") : "")); };
  for (const [d, nm] of [["a", "いろいろな形の記入表"], ["b", "意地の悪い形"], ["c", "セルの結合・化粧品・書き方の違う用紙"], ["d", "見出しと答えの書き方"]]) { const W = want(d), E = []; let n = 0, slow = 0; for (const f of Object.keys(W)) { const r = await reg([[f, b64(d, f)]]), o = exact(r, W[f]); ALL[d + "/" + f] = r; n++; slow = Math.max(slow, r.ms); if (o.length) E.push(f + "　" + o.join("　")); } say(!E.length, nm + " " + n + "種類　違う資料 " + E.length + "　いちばん長い登録 " + slow + "ミリ秒", E); }
  for (const g of ["f", "h"]) { const W = want(g), E = []; let n = 0, k = 0; for (const f of Object.keys(W)) { const r = await reg([[f, b64(g, f)]]), [o, x] = loose(r, W[f]); ALL[g + "/" + f] = r; n++; k += x; if (o.length) E.push(f + "（" + W[f]._head + "）　" + o.join("　")); } say(!E.length, (g === "f" ? "くじで形を変えた記入表 " : "くじの2組め（必須の印・知らない見出しなど） ") + n + "通り　違う資料 " + E.length + "（ほかに、成分の表の選び方の違い " + k + "）", E); }
  { const W = want("n"), E = [], K = new Set(["comp", "ccols", "price", "pcols", "ms", "errs"]), id = (r) => { const a = Object.assign({}, r.attrs); delete a.inci; return Object.assign({}, r, { attrs: a }); }; let n = 0, k = 0;
    for (const f of Object.keys(W)) { const x = [[f, b64("n", f)]]; await p.evaluate(() => { IMP25.opt.form = false; }); const z = await reg(x); await p.evaluate(() => { IMP25.opt.form = true; }); const r = await reg(x), A = id(z), B = id(r), o = Object.keys(B).filter((q) => !K.has(q) && J(A[q]) !== J(B[q])); ALL["n/" + f] = r; n++; if (J(z.comp) !== J(r.comp) || J(z.price) !== J(r.price)) k++; if (r.errs.length) o.push("エラー" + r.errs); if (o.length) E.push(f + "　" + o.map((q) => q + "：" + J(A[q]).slice(0, 90) + " → " + J(B[q]).slice(0, 90)).join("　")); }
    say(!E.length, "普通の資料 " + n + "通り　成分・価格の表のほかの値が変わった資料 " + E.length + "（成分・価格の表が変わった資料 " + k + "）", E); }
  /* いくつもの資料を一度に・足す・貼った文 */
  { const V = want("a")["a1_標準.xlsx"], E = [], A = "a", E1 = "e1_記入例.xlsx", D1 = "d1_規格書_検査方法.xlsx", N2 = "n2_規格書.docx", ck = (nm, r, w) => { ALL["x/" + nm] = r; const o = exact(r, w); if (o.length) E.push(nm + "　" + o.join("　")); };
    const W1 = Object.assign({}, V, { noex: 1, comp: null });
    ck("記入例のシートと規格書を一度に", await reg([[E1, b64(A, E1)], [N2, b64(A, N2)]], "many"), W1);
    ck("規格書と記入例のシートを一度に", await reg([[D1, b64(A, D1)], [E1, b64(A, E1)]], "many"), W1);
    ck("記入例のシートで登録した後、規格書を足す", await reg([[E1, b64(A, E1)], [D1, b64(A, D1)]], "add"), W1);
    ck("規格書で登録した後、記入例のシートを足す", await reg([[D1, b64(A, D1)], [E1, b64(A, E1)]], "add"), W1);
    ck("貼った文（タブ区切り・記入例）", await reg([["", fs.readFileSync(D + "a/n4_記入例.txt", "utf8")]], "text"), Object.assign({}, want("a")["n4_記入例.txt"], { noex: 1 }));
    ck("貼った文（タブ区切り・検査方法）", await reg([["", fs.readFileSync(D + "a/n4_規格書.txt", "utf8")]], "text"), want("a")["n4_規格書.txt"]);
    say(!E.length, "いくつも一度に・足す・貼った文 6通り　違う物 " + E.length, E); }
  if (process.env.OUT) { fs.mkdirSync(process.env.OUT, { recursive: true }); fs.writeFileSync(path.join(process.env.OUT, "form.json"), J(ALL)); }
  console.log("NG", bad, "エラー記録", J(log.slice(0, 5)), "sec", Math.round((Date.now() - t0) / 1000)); await b.close(); process.exit(0);
})().catch((e) => { console.error("CRASH", String(e && e.stack).slice(0, 600)); process.exit(1); });
