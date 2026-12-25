// 長い原文を分けて残した後も、社内用の列（仕入価格・備考）が外れるか：「分けずに外した結果」と「分けてから1つずつ外した結果」を突き合わせる（引数：アプリのフォルダ）
// 層の中の関数を試すため、開いた画面の中だけで、最後に試験用の口を足した写しを動かす（アプリの物は変えない）
const L = require("./lib.js"), fs = require("fs"), path = require("path");
(async () => {
  const dir = path.resolve(process.argv[2]), s = await L.serve(dir), src = fs.readFileSync(dir + "/imp1225/imp25.js", "utf8"), end = src.lastIndexOf("})();");
  const mod = src.slice(0, end) + "  I._ = { parts: parts, fit: fit, bars: bars, barAt: barAt, carry: carry };\n" + src.slice(end);
  const X = await L.open(s.url, { hook: 1 });
  const ok = await X.p.evaluate((t) => { delete window.IMP25; try { (0, eval)(t); } catch (e) { return String(e); } return !!(window.IMP25 && IMP25._); }, mod);
  if (ok !== true) console.log("試験用の口", ok);
  if (ok !== true) process.exit(1);
  const R = await X.p.evaluate(() => {
    const I = IMP25, cl = V127LRN.noCost, out = [], RX = /ZCOST\d+|ZMEMO\d+/g, cnt = (s) => (String(s).match(RX) || []).length;
    const H = ["品番", "商品名", "英語商品名", "カテゴリ", "内容量", "希望小売価格", "卸価格", "仕入価格", "最小ロット", "OEM最小ロット", "商標取得国", "販売禁止国", "賞味期限", "特徴", "備考"];
    const row = (i) => ["HN-" + String(i).padStart(3, "0"), "国産はちみつ 味" + i + "番", "Domestic Honey No." + i, "食品", (100 + i) + "g", "¥" + (1200 + i), "¥" + (700 + i), "¥" + (400 + i) + "（ZCOST" + i + "）", (24 * (i % 5 + 1)) + "個", (1000 + i * 100) + "個", "日本・アメリカ", "中国・韓国", "製造日より18か月", "国産の原料だけを使い、香りを残す低い温度で仕上げた品です。", "社内メモZMEMO" + i + "：次回値上げ予定"];
    const list = (n, sep, from) => [H.join(sep)].concat(Array.from({ length: n }, (_, i) => row((from || 0) + i + 1).join(sep))).join("\n");
    const q = (v) => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    const csv = (n, nl) => [H.map(q).join(",")].concat(Array.from({ length: n }, (_, i) => { const r = row(i + 1); r[13] = "国産の原料だけを使い、" + (nl ? "\n" : "") + "香りを残す、低い温度で仕上げた品です。"; r[14] = r[14] + (nl ? "\n2行目のメモ,カンマ入りZMEMO" + (i + 1) : ""); return r.map(q).join(","); })).join("\n");
    const spec = (n) => ["確認の区分 | 日本語 | English | 中身 | 担当の人"].concat(Array.from({ length: n }, (_, i) => `区分${i} | 検査の項目${i} | Check item ${i} | 結果は基準の中に入っていました（${i}回目の確かめ） | 品質係${i}`)).join("\n");
    const prose = (n) => Array.from({ length: n }, (_, i) => `話した事${i}：展示会の準備について、担当の会社と日程を合わせました。`).join("\n");
    const form = (n) => ["項目 | 内容 | 備考"].concat(Array.from({ length: n }, (_, i) => `質問の項目${i} | 答えの中身${i} を書く所です | 記入の例${i}`)).join("\n");
    const pl = (n, sep) => [["品番", "サイズ", "卸価格", "仕入価格", "最低ロット"].join(sep)].concat(Array.from({ length: n }, (_, i) => [`KB-${i}`, `直径${10 + i}mm・長さ${100 + i}mm・ステンレス`, `¥${700 + i}`, `¥${400 + i}（ZCOST${i}）`, `${10 + i}個`].join(sep))).join("\n");
    const C = {
      商品名の列が無い価格表: "【価格表】\n" + pl(500, " | ") + "\n【送料】\n国 | 日数 | 送料 | 箱 | 船\n台湾 | 5日 | ¥3,000 | 1 | 可", 左上が空の長い価格表: "【価格表】\n" + pl(500, " | ").replace("品番 | ", ""), 商品名の列が無い価格表のタブ: pl(500, "\t"), 商品名の列が無い価格表のカンマ: pl(500, ","), 文のあとに価格表: prose(400) + "\n【価格表】\n" + pl(400, " | "), 商品名の列が無い長い価格表: "【価格表】\n" + pl(2500, " | "),
      一覧だけ: "【商品リスト】\n株式会社みほん食品　商品リスト\n" + list(260, " | "),
      一覧のあとに規格の表: "【商品リスト】\n" + list(90, " | ") + "\n【規格】\n" + spec(300),
      規格の表のあとに一覧: "【規格】\n" + spec(260) + "\n【商品リスト】\n" + list(90, " | "),
      一覧のあとに文: "【商品リスト】\n" + list(90, " | ") + "\n【連絡】\n" + prose(400),
      空の行をはさむ: list(90, " | ") + "\n\n" + list(60, " | ", 200).split("\n").slice(1).join("\n") + "\n\n" + prose(200),
      一覧が2つ: "【春】\n" + list(80, " | ") + "\n【秋】\n品番 | 商品名 | 仕入価格 | 内容量\n" + Array.from({ length: 500 }, (_, i) => `AK-${i} | 秋の品${i} | ¥${i}（ZCOST${i}） | ${i}g`).join("\n"),
      タブ区切り: list(200, "\t"),
      カンマ区切り: csv(200), カンマ区切りで改行入り: csv(200, 1),
      文だけ: prose(900), 記入の表: form(700),
      長い一覧で間を省く: "【商品リスト】\n" + list(900, " | "),
      前書きが長い一覧で間を省く: "【商品リスト】\n" + prose(1200) + "\n" + list(900, " | "),
      "たくさんのシート": Array.from({ length: 30 }, (_, k) => "【シート" + k + "】\n" + prose(30) + "\n" + list(60, " | ", k * 100)).join("\n"),
    };
    Object.keys(C).forEach((k) => {
      const x = C[k], t0 = performance.now(), P = I._.parts([{ id: "S1", name: "見本.xlsx", txt: x, on: 1 }], {}, 0), ms = performance.now() - t0;
      const sum = P.reduce((n, s) => n + s.txt.length, 0), long = Math.max(...P.map((s) => s.txt.length));
      // 分けた物をつなぎ直す（付けた見出しは除く）→ 分ける前（間を省いた時はその文）と同じか
      const B = P.map((s) => s.txt); const cut = x.length > 60000;                         // 60,000字を超える原文は、間を省いて残す
      const whole = cl(x), parts = P.map((s) => cl(s.txt)), wl = whole.split("\n"), left = parts.reduce((n, s) => n + cnt(s), 0);
      const set = new Map(); wl.forEach((l) => set.set(l, (set.get(l) || 0) + 1));
      const got = new Map(); parts.forEach((s, i) => s.split("\n").forEach((l, j) => got.set(l, (got.get(l) || 0) + 1)));
      let miss = 0, extra = 0, ex = []; set.forEach((n, l) => { if (l.trim() && !got.has(l)) { miss++; if (ex.length < 2) ex.push("無い：" + l.slice(0, 60)); } }); got.forEach((n, l) => { if (l.trim() && !set.has(l)) { extra++; if (ex.length < 4) ex.push("余り：" + l.slice(0, 60)); } });
      const good = left === 0 && cnt(whole) === 0 && long <= 12000 && (cut ? sum <= 60000 : !miss && !extra);
      out.push(`${good ? "○" : "×"} ${k}｜元 ${x.length}字 → ${P.length}つ・合計 ${sum}・いちばん長い ${long}｜印 元 ${cnt(x)} → 分けずに外した後 ${cnt(whole)}・分けて外した後 ${left}｜行の違い 無い${miss} 余り${extra}${cut ? "（間を省く長さ）" : ""}｜${ms.toFixed(0)}ms ${ex.join(" ／ ")}`);
    });
    // 引き継ぎ・価格表
    const v = (n) => ({ a: { vcTm: "国" + n }, ban: [], more: [] }), pr = (s, n, d) => ({ name: n, x: { item: n, sku: s, vc25: d } });
    const P0 = { prods: [pr("HN-001", "国産はちみつ アカシア", v(1)), pr("HN-002", "国産はちみつ 百花", v(2)), pr("", "柚子みそ", v(3))] };
    const x = { _multi: [{ item: "ハチミツ（アカシア）", sku: "HN001" }, { name: "国産はちみつ・百花" }, { item: "柚子みそ（200g）" }, { item: "国産はちみつ" }, { item: "まったく別の品" }, { item: "柚子みそ", vc25: v(9) }] };
    I._.carry(P0, x, {}); const g = x._multi.map((p) => (p.vc25 ? p.vc25.a.vcTm : "無し")).join("・"); out.push((g === "国1・国2・国3・無し・無し・国9" ? "○" : "×") + " 同じ商品への引き継ぎ：" + g);
    return out;
  });
  R.forEach((x) => console.log(x)); console.log("NG", R.filter((x) => /^×/.test(x)).length, "エラー記録", JSON.stringify(X.log.slice(0, 5))); await X.b.close(); process.exit(0);
})().catch((e) => { console.error("CRASH", e); process.exit(1); });
