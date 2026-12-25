// 答えが遅い・長すぎる時の逃げ道（引数：アプリ）。1回目＝(a)時間がかかって失敗 (b)長さの上限で切れる (c)すぐ失敗 → 2回目の頼み方と結果を見る
const M = require("./many.js"), { L, F, D } = M, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const RAW = (b, t) => ({ id: "msg_x", type: "message", role: "assistant", model: b.model, content: [{ type: "text", text: t }], stop_reason: "max_tokens", usage: { input_tokens: 100, output_tokens: 100 } });
const T = { a: "時間がかかって失敗", b: "長さの上限で切れる", c: "すぐ失敗", d: "短い答えも1回切れる" };
(async () => { const s = await L.serve(process.argv[2]), only = (process.argv[3] || "a,b,c,d").split(","); let C = [], md = "", n = 0, T0 = Date.now();
  const ai = async (b) => { const sys = M.sysOf(b), q = M.qOf(b); if (!/資料読み取り専門家/.test(sys)) return M.ai(b); n++; C.push({ n, at: Date.now() - T0, max: b.max_tokens, ef: (b.output_config || {}).effort, short: (sys.match(/今回は短く答える/g) || []).length === 1 && !/今回は短く/.test(q), again: (sys.match(/最後まで閉じた完全な JSON/g) || []).length === 1 && !/※必ず/.test(q), end: /ZZZ-END/.test(q), rule: (sys.match(/追加の規則（読み取り）/g) || []).length, safe: (sys.match(/【安全の決まり】/g) || []).length, text: (q.match(/国産はちみつ 製品規格書/g) || []).length });
    const good = M.HX({ t: { bad: ["item"] } });
    if (md === "a" && n === 1) { await wait(2600); return { type: "error" }; }
    if (md === "b" && n === 1) return RAW(b, good.slice(0, 300));
    if (md === "c" && n === 1) return "読めませんでした";
    if (md === "d") { if (n === 1) { await wait(2600); return { type: "error" }; } if (n === 2) return RAW(b, good.slice(0, 200)); }
    return good; };
  const { b, p, log } = await L.open(s.url, { ai }); let bad = 0;
  for (const k of only) { md = k; n = 0; C = []; T0 = Date.now();
    await p.evaluate(() => { IMP25.lim.slow = 2300; IMP25.errs.length = 0; TENS.length = 0; TEN = null; TIDX = 0; try { FILL.on = false; FILL.log = []; FILL.cur = null; } catch (e) { } try { localStorage.removeItem("bc20_ten_" + SES.code); } catch (e) { } try { RDX.goKey("up"); } catch (e) { go("up"); } }); await p.waitForTimeout(500);
    await p.setInputFiles("#fin", [F(D + "long20k.xlsx")]); await p.waitForFunction(() => TENS.length > 0, null, { timeout: 30000 }).catch(() => 0); await p.waitForTimeout(900);
    const g = await M.grab(p); const want = { a: C.length === 2 && C[1].short && !C[1].again && C[1].ef === "medium" && /長くなりすぎた/.test(g.note), b: C.length === 2 && C[1].short && C[1].ef === "medium" && /長くなりすぎた/.test(g.note), c: C.length === 2 && !C[1].short && C[1].again && !g.note, d: C.length === 3 && C[2].short && C[2].ef === "high" && /長くなりすぎた/.test(g.note) }[k];
    const ok = want && C.every((x) => x.end && x.rule === 1 && x.safe === 1 && x.text === 1) && g.t.moq === "240個" && g.t.co === "株式会社みほん食品"; if (!ok) bad++;
    console.log((ok ? "○ " : "× ") + k + " " + T[k], JSON.stringify(C), JSON.stringify([g.first && g.first.slice(0, 30), g.t.item, g.t.co, g.t.moq, g.note, g.imp && g.imp.errs]).slice(0, 420)); }
  console.log("NG", bad, log.slice(0, 3)); await b.close(); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
