// 22.37 の「商品リストの列の読み取り」「社内用の列（仕入価格・備考）を外へ出す文から外す仕組み」と重なる所、仕入価格を価格表に入れない所（引数：アプリのフォルダ 場面,場面…）
const M = require("./many.js"), { L, F, D } = M;
const P = (i, o) => Object.assign({ name: `国産はちみつ 味${i}番`, item: `国産はちみつ 味${i}番`, itemEn: `Domestic Honey No.${i}`, sku: `HN-${String(i).padStart(3, "0")}`, hs: "", cert: "", shelf: "製造日より18か月", lead: "", moq: `${24 * (i % 5 + 1)}個`, ctn: "", cat: "食品", store: "常温", strengths: [], ev: { moq: "最小ロット", shelf: "製造日より18か月" } }, o || {});
const X = (n, f, o) => JSON.stringify(Object.assign({ summary: "商品リスト", docType: "商品リスト", co: "株式会社みほん食品", coEn: "Mihon Foods Co., Ltd.", origin: "日本", term: "", pay: "", pol: "", targets: [], products: Array.from({ length: n }, (_, i) => P(i + 1, f && f(i + 1))), notes: [], bad: [] }, o || {}));
const memo = () => F(D + "memo.txt"), list = () => F(D + "plist4.xlsx");
/* 仕入価格の列・行を、AI が価格表に入れてきた答え */
const COST = (i) => (i % 2 ? { priceCols: ["規格", "希望小売価格", "卸価格", "仕入価格"], priceRows: [[`${100 + i}g`, `¥${1200 + i}`, `¥${700 + i}`, `¥${400 + i}`]] } : { priceCols: ["項目", "内容"], priceRows: [["希望小売価格", `¥${1200 + i}`], ["卸価格", `¥${700 + i}`], ["仕入価格", `¥${400 + i}`]] });
const keep = (r) => r.L.every((t) => t.tm === "日本・アメリカ" && /^最小 /.test(t.oem || "") && /百貨店/.test(t.ch || "") && /ホテル/.test(t.use || "") && t.ban === "中国・韓国" && /ZMEMO/.test(t.qa));
/* 仕入価格・掛け率は価格表と成分表に入らず、「社内参考」の欄に入る。卸価格・コストコ向けは残る（again＝登録の後に、原文からもう一度埋める所も通す） */
const shut = (r) => r.src.every((s) => s.left === 0);
const inner = (t, v) => !/仕入|掛け率|ZCOST/.test(t.price + t.comp) && v.every((x) => (t.cost || "").includes(x));
const clean = (r) => r.src.length > 0 && r.src.every((s) => s.len <= 12000 && s.left === 0 && s.head);
/* 原文として残すのは、合計 60,000字まで（それを超える表は、間を省いて、前と後ろを残す） */
const SC = {
  long: { files: () => [F(D + "plist300.xlsx")], want: (r) => r.n === 10 && r.src.length >= 4 && clean(r) && r.items >= 250 && r.last === "HN-300" && keep(r) },
  longm: { files: () => [F(D + "plist300.xlsx"), memo()], ext: X(4, null, { more: 296 }), want: (r) => r.n === 10 && r.src.length >= 5 && clean(r) && r.items >= 200 && r.last === "HN-300" && keep(r) },
  csv: { files: () => [F(D + "plist90.csv"), memo()], noai: 1, want: (r) => r.src.length >= 3 && clean(r) && r.items === 90 },
  mix: { files: () => [list(), memo()], ext: X(4), want: (r) => r.n === 4 && keep(r) && r.L.every((t, i) => t.msrp === `¥${1201 + i}` && /希望小売価格/.test(t.price) && !/仕入/.test(t.price)) },
  cost: { files: () => [list(), memo()], ext: X(4, COST), want: (r) => r.n === 4 && keep(r) && r.L.every((t) => /希望小売価格/.test(t.price) && /卸価格/.test(t.price) && !/仕入/.test(t.price)) && r.imp.n.cost > 0 },
  /* AI が商品名を読み違えた（資料に無い名前。中の数字だけは資料にある）→ 機械が拾った正しい名前を残す */
  name: { files: () => [F(D + "form2.xlsx"), memo()], ext: X(1), want: (r) => r.n === 1 && r.calls.some((c) => c[0] === "ext") && r.L[0].item === "国産はちみつ 柚子ブレンド" },
  form: { files: () => [F(D + "cost_form.xlsx")], noai: 1, again: 1, want: (r) => r.n === 1 && shut(r) && inner(r.L[0], ["¥400"]) && /\["卸価格","¥700"\]/.test(r.L[0].price) && /\["コストコ向け価格","¥650"\]/.test(r.L[0].price) },
  form3: { files: () => [F(D + "cost_form3.xlsx")], noai: 1, again: 1, want: (r) => r.n === 1 && shut(r) && inner(r.L[0], ["¥400"]) && /\["卸価格","¥700"\]/.test(r.L[0].price) && /\["コストコ向け価格","¥650"\]/.test(r.L[0].price) },
  sheet: { files: () => [F(D + "cost_sheet.xlsx")], noai: 1, again: 1, want: (r) => r.n === 1 && shut(r) && inner(r.L[0], ["瓶 200g ¥400", "瓶 500g ¥900"]) && r.L[0].price === '[["種類","卸価格","最低ロット"],[["瓶 200g","¥700","120個"],["瓶 500g","¥1,500","60個"]]]' },
  formai: { files: () => [F(D + "cost_form.xlsx"), memo()], again: 1, ext: X(1, (i) => Object.assign({ name: "国産はちみつ 柚子ブレンド", item: "国産はちみつ 柚子ブレンド", moq: "120個" }, COST(1))), want: (r) => r.n === 1 && r.calls.some((c) => c[0] === "ext") && shut(r) && inner(r.L[0], []) && /卸価格/.test(r.L[0].price) },
  none: { files: () => [list(), memo()], ext: X(0), want: (r) => r.n === 4 && keep(r) && r.L.every((t, i) => t.sku === `HN-00${i + 1}` && t.coEn === "Mihon Foods Co., Ltd.") },
};
const look = (p, again) => p.evaluate((again) => {
  if (again) { try { TEN._v54srcSig = ""; v54upldFromSources(TEN); v68pAbsorb(TEN); } catch (e) { IMP25.errs.push("again " + e); } }
  const S = (v) => (v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v)), cnt = (s, re) => (String(s || "").match(re) || []).length, RX = /ZCOST\d+|ZMEMO\d+/g, A = (TEN && TEN.sources) || [], all = new Set();
  const src = A.map((s) => { const x = String(s.txt || ""), c = V127LRN.noCost(x); (c.match(/HN-\d{3}/g) || []).forEach((k) => all.add(k)); return { name: s.name, len: x.length, raw: cnt(x, RX), left: cnt(c, RX), head: !/^(?:HN-|"?HN-)/.test(x.trim()) }; });
  let dk = -1; try { dk = cnt(S(dk3Corpus(TEN)), RX); } catch (e) { IMP25.errs.push("dk " + e); } /* 営業資料を作る AI に渡す材料に、社内用の印が残った数 */
  let mail = ""; try { mail = S(dmBrief().price); } catch (e) { IMP25.errs.push("mail " + e); } /* バイヤーへ直接送るメールの価格の欄（資料の仕入価格は ¥400 台） */
  return { n: TENS.length, dk, mail, raw: src.reduce((n, s) => n + s.raw, 0), items: all.size, last: [...all].sort().pop() || "", src, L: TENS.slice(0, 12).map((t) => { const a = t.v68attrs || {}; let ban = ""; try { ban = Object.keys(v83banSt(t).m || {}).join("・"); } catch (e) { ban = "?" + e; } return { item: t.item, sku: t.sku, coEn: t.coEn, msrp: t.msrp, tm: a.vcTm, oem: a.vcOem, ch: a.vcCh, use: a.vcUse, ban, qa: S((t.extraQA || []).map((q) => q.a)), price: S([t.priceCols, t.priceRows]), comp: S(t.compRows), cost: S(a.cost) }; }), imp: { n: Object.assign({}, IMP25.n), errs: IMP25.errs.slice() } }; }, again);
(async () => {
  const names = (process.argv[3] || Object.keys(SC).join(",")).split(","), s = await L.serve(process.argv[2]), { b, p, log } = await L.open(s.url, { ai: M.ai }); let bad = 0;
  for (const nm of names) { const sc = SC[nm]; if (!sc) { console.log("??", nm); continue; } M.set(sc); let r, ok = false;
    try {
      await p.evaluate((noai) => { IMP25.n = { full: 0, pdf: 0, chk: 0, book: 0, diff: 0, cost: 0, err: 0 }; IMP25.errs.length = 0; LLM.on = !noai; LLM.act.anthropic = !noai; LLM.keys.anthropic = noai ? "" : ["sk", "ant", "api03", "dummy"].join("-"); TENS.length = 0; TEN = null; try { TIDX = 0; FILL = { on: false, log: [], cur: null, sel: [] }; } catch (e) { } try { Object.keys(localStorage).filter((k) => /v33aq|aq_|bc20_ten_|pendbak/i.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { } }, !!sc.noai);
      await p.waitForTimeout(500); await p.keyboard.press("Escape").catch(() => 0); await p.setInputFiles("#fin", sc.files());
      await p.waitForFunction(() => TENS.length > 0, null, { timeout: 40000 }).catch(() => 0); await p.waitForTimeout(900);
      for (let k = 0; k < 3; k++) { const hit = await p.evaluate(() => { const x = [...document.querySelectorAll("button")].find((e) => /^(すべて反映する|反映して進める|すべて登録)/.test(e.innerText.trim()) && e.offsetParent); if (x) x.click(); return !!x; }); if (!hit) break; await p.waitForTimeout(900); }
      r = await look(p, sc.again); r.calls = M.calls().map((c) => [c.kind, c.len]); ok = !!sc.want(r) && r.dk === 0 && !/¥4\d\d(?!\d)/.test(r.mail) && !r.imp.errs.length;
    } catch (e) { console.log("  止まった", String(e).slice(0, 300)); }
    if (!ok) bad++; console.log((ok ? "○ " : "× ") + nm, r ? JSON.stringify({ n: r.n, items: r.items, last: r.last, raw: r.raw, dk: r.dk, mail: r.mail, calls: r.calls, src: r.src, L: r.L.slice(0, ok ? 1 : 4), imp: r.imp }).slice(0, ok ? 1100 : 3200) : ""); }
  console.log("NG", bad, "エラー記録", JSON.stringify(log.slice(0, 5))); await b.close(); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
