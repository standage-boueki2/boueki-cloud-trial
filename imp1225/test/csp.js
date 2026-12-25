// 公開の候補をそのまま開き、CSP の違反・エラー・読み込みの失敗が無いかを見る（引数：フォルダ）
const M = require("./many.js"), { L, F, D } = M;
(async () => { const s = await L.serve(process.argv[2]); M.set({}); const { b, p, log, c } = await L.open(s.url, { ai: M.ai }); const V = [];
  p.on("console", (m) => { if (/Content Security Policy|Refused to|violat/i.test(m.text())) V.push(m.text().slice(0, 200)); }); p.on("response", (r) => { if (r.url().startsWith(s.url) && r.status() >= 400) V.push(r.status() + " " + r.url().replace(s.url, "")); });
  await p.reload({ waitUntil: "load" }).catch((e) => V.push("reload " + e)); await p.waitForTimeout(9000);
  const st = await p.evaluate(() => ({ ver: BC20_VER, build: BC20_BUILD, imp: typeof IMP25 === "object" && IMP25.sw, wrap: ["buildTenant", "llmXtract", "xPend", "mergeTen", "entriesCorpus", "v68pAbsorb"].map((k) => typeof window[k]), last: [...document.scripts].slice(-3).map((x) => x.getAttribute("src")), body: document.body.innerText.length }));
  console.log(process.argv[2], JSON.stringify(st)); console.log("CSP・読み込みの問題", V.length, JSON.stringify(V.slice(0, 5)), "エラー", JSON.stringify(log.slice(0, 5)));
  await b.close(); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
