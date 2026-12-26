// 商品リスト（1行に1商品。会社の登録シートなど）の試験：商品の数と、商品ごとの値。資料は mklist.py が data/list/ に作る（作り物だけ）
// 使い方：node lists.js <アプリのフォルダ> [名前の始まり]　　SEED=1 を付けると、見出しの言葉・並び・段の数をくじで変えた資料（mklistr.py。何も付けなければ100個、N=数）
const L = require("./lib.js"), fs = require("fs"), path = require("path"), K = process.env.SEED, D = path.join(__dirname, "data", K ? "listr_" + K : "list");
if (!fs.existsSync(path.join(D, "want.json"))) require("child_process").execFileSync("python3", [path.join(__dirname, K ? "mklistr.py" : "mklist.py")], { stdio: "inherit" });
(async () => {
  const W = JSON.parse(fs.readFileSync(path.join(D, "want.json"), "utf8")), s = process.env.LIVE ? { url: process.env.LIVE } : await L.serve(process.argv[2]); const { b, p, log } = await L.open(s.url, {}); let ng = 0, n = 0;
  for (const nm of Object.keys(W).filter((x) => !process.argv[3] || x.startsWith(process.argv[3]))) {
    const r = await p.evaluate(async ([nm, b64]) => {
      LLM.on = false; LLM.act.anthropic = false; TENS.length = 0; TEN = null; const S = (v) => String(v == null ? "" : v).trim();
      const t = await fileToTenant(new File([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], nm)), P = ((t._pend || {}).prods || []).map((x) => x.x || x), txt = (t.sources || []).map((x) => x.txt).join("\n");
      const one = (x) => { const g = (R, re) => S(((R || []).find((q) => re.test(S(q[0]))) || [])[1]); return { item: S(x.item), shelf: S(x.shelf), store: S(x.store), msrp: S(x.msrp), moq: S(x.moq), origin: S(x.origin), whole: g(x.priceRows, /卸/), size: g(x.dimRows, /サイズ/), kg: g(x.dimRows, /重量/), price: JSON.stringify(x.priceRows || []), tier: (x.priceRows || []).filter((q) => /〜$/.test(q[0])), all: JSON.stringify(x) }; };
      let note = ""; try { TENS.length = 0; TENS.push(t); TEN = t; TIDX = 0; FILL = { on: false, log: [], cur: null, sel: [] }; fillStart(); note = FILL.log.filter((m) => m && m.imp25).map((m) => m.html).join(" "); } catch (e) { note = "知らせの確かめで失敗 " + e; }
      return { P: P.map(one), al: (t.allergens || []).join("・"), txt, note };
    }, [nm, fs.readFileSync(path.join(D, nm)).toString("base64")]);
    const bad = [], q = Array.isArray(W[nm]) ? { p: W[nm] } : W[nm], w = q.p; n++;
    if (r.P.length !== w.length) bad.push("商品の数 " + r.P.length + "（正しい " + w.length + "）：" + r.P.map((x) => x.item.replace(/\s+/g, " ")).join("／"));
    else w.forEach((x, i) => Object.keys(x).forEach((k) => { const v = r.P[i][k]; if (k === "price" ? JSON.stringify(r.P[i].tier) !== JSON.stringify(x[k]) : k === "none" ? x[k].some((q) => (r.P[i].price + "").indexOf(q) >= 0) : k === "all" ? !x[k].every((q) => v.indexOf(q) >= 0) : v !== x[k]) bad.push(x.item + " の " + k + "：" + (k === "all" ? "無い" : JSON.stringify(k === "price" ? r.P[i].tier : v)) + "（正しい " + JSON.stringify(x[k]) + "）"); }));
    if (q.note ? r.note.indexOf(q.note) < 0 : r.note) bad.push("知らせ：" + (r.note || "無い"));
    if (q.keep && r.txt.indexOf(q.keep) < 0) bad.push("原文から消えた：" + q.keep);
    if (r.al) bad.push("入力例のアレルゲンが付いた：" + r.al);
    if (/見本しょうゆ麺|見本クッキー|〇〇ソース|見本ソース/.test(r.txt)) bad.push("原文に入力例が残っている");
    if (bad.length) ng++;
    if (!K || bad.length) console.log(bad.length ? "×" : "○", nm, K ? q.style + "［" + q.head + "］" : "", bad.join("　").slice(0, 700));
  }
  if (K && !ng) console.log("○ くじで見出しを変えた商品リスト", n, "個（種 " + K + "）");
  console.log("NG", ng, "／", n, "エラー記録", JSON.stringify(log.slice(0, 4))); await b.close(); process.exit(ng || log.length ? 1 : 0);
})().catch((e) => { console.log("CRASH", String(e.message).slice(0, 500)); process.exit(1); });
