// 見出しの言葉ごとに、その行がどの欄に入るかの試験（作り物）。商品名・製造者・内容量だけの表のいちばん上に、1行ずつ足して比べる
// 使い方：node labels.js <アプリのフォルダ> [text|qa|std]   text＝表ではなく、貼った文で試す・qa＝「質問｜回答｜備考」の表・std＝「項目｜内容｜備考」の表（どちらも、備考を全部の行に入れる）
// 1行の書き方：見出し=値 > 入る欄。「+item」は、商品名の行が無い時だけ商品名に使う。右が無い行は、どの欄にも入らない
const L = require("./lib.js"), fs = require("fs"), path = require("path");
const T = fs.readFileSync(path.join(__dirname, "labels.txt"), "utf8").split("\n").filter((l) => l && l[0] !== "#").map((l) => { const [a, w = ""] = l.split(" > "), i = a.indexOf("="); return { h: a.slice(0, i), v: a.slice(i + 1), w: w.replace("+item", "").split(",").filter(Boolean).sort().join(","), late: / > .*\+item/.test(l) }; });
(async () => {
  const s = process.env.LIVE ? { url: process.env.LIVE } : await L.serve(process.argv[2]), { b, p, log } = await L.open(s.url, {});
  const R = await p.evaluate(async ([T, how]) => {
    LLM.on = false; LLM.act.anthropic = false; const K = ["co", "coEn", "item", "itemEn", "sku", "origin", "cert", "shelf", "store", "msrp", "moq", "lead", "ctn", "term", "pay", "pol", "hs"], O = [], base = [["商品名", "見本の米めん"], ["製造者", "見本食品株式会社"], ["内容量", "180g"]];
    const HEAD = { qa: ["質問", "回答", "備考"], std: ["項目", "内容", "備考"] }[how];
    const go = async (rows) => {
      if (HEAD) rows = [HEAD].concat(rows.map((r) => r.concat("確認ずみ")));
      TENS.length = 0; TEN = null; const t = how === "text" ? await textToTenant(rows.map((r) => r.join("：")).join("\n"), "貼った文") : await fileToTenant(new File([rows.map((r) => r.map((c) => /[",]/.test(c) ? '"' + c + '"' : c).join(",")).join("\n")], "x.csv"));
      TENS.push(t); TEN = t; v54upldFromSources(t); v68pAbsorb(t); const o = {}; K.forEach((k) => { if (t[k] && !(k === "hs" && t.hsGuess)) o[k] = String(t[k]); });
      if ((t.allergens || []).length) o.al = t.allergens.join("・"); ["price", "comp", "dim"].forEach((k) => { if ((t[k + "Rows"] || []).length) o[k] = JSON.stringify(t[k + "Rows"]); }); if ((t.targets || []).length) o.targets = t.targets.join("・"); return o;
    };
    const diff = (a, z) => [...new Set([...Object.keys(a), ...Object.keys(z)])].filter((k) => a[k] !== z[k]).sort(), B = await go(base), N = await go(base.slice(1));
    for (const t of T) { const x = await go([[t.h, t.v]].concat(base)), y = await go([[t.h, t.v]].concat(base.slice(1))); O.push([diff(B, x).join(","), diff(N, y).indexOf("item") >= 0, x.item, x.co, y.item]); }
    return { B, O };
  }, [T, process.argv[3] || ""]);
  const E = []; T.forEach((t, i) => { const [k, late, item, co, alone] = R.O[i], own = t.w.split(",").includes("item"); if (k !== t.w) E.push(t.h + "｜" + t.v + "　入った欄 " + (k || "なし") + "（正しい " + (t.w || "なし") + "）" + (/item/.test(k) && !own ? "　商品名＝" + item : "") + (/\bco\b/.test(k) && !/\bco\b/.test(t.w) ? "　会社名＝" + co : "")); else if (late !== (t.late || own)) E.push(t.h + "｜" + t.v + "　商品名の行が無い時の商品名 " + (alone || "空")); });
  const base = R.B.item === "見本の米めん" && R.B.co === "見本食品株式会社";
  console.log((E.length || !base ? "× " : "○ ") + "見出しの言葉 " + T.length + "種類" + ({ text: "（貼った文）", qa: "（質問・回答・備考の表）", std: "（項目・内容・備考の表）" }[process.argv[3]] || "") + "　違う物 " + E.length + (E.length ? "\n   " + E.slice(0, +process.env.MAX || 12).join("\n   ") : ""));
  console.log("NG", E.length + (base ? 0 : 1), "エラー記録", JSON.stringify(log.slice(0, 4))); await b.close(); process.exit(E.length || !base || log.length ? 1 : 0);
})().catch((e) => { console.log("CRASH", String(e.message).slice(0, 500)); process.exit(1); });
