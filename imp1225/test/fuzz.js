// 資料をたくさん作って、登録の途中の処理に通す（引数：アプリのフォルダ）。資料は全部、作り物の言葉の組み合わせ（毎回同じ並び）
// 1）普通の書き方の資料 2,500通り：直しあり・なしで、狙った所（アレルゲンの欄・文や1行の金額より価格の表を使う所・見出しの「配合率」が入った成分の表や、記入表に隠れていた成分の表を、資料の表そのものに替える所）のほかは、入る値が同じか
// 2）まぎらわしい資料 1,500通り（日英併記・要確認・確認表・工程・分析中・仕入価格・メモの文）：直しありで、おかしな値が1つも入らないか
const L = require("./lib.js"), fs = require("fs"), path = require("path");
(async () => {
  const dir = path.resolve(process.argv[2]), s = await L.serve(dir), src = fs.readFileSync(dir + "/imp1225/imp25.js", "utf8"), end = src.lastIndexOf("})();");
  const mod = src.slice(0, end) + "  I._ = { retab: retab, priv: priv };\n" + src.slice(end), X = await L.open(s.url, { hook: 1 });
  await X.p.evaluate((t) => { window.IMP25_0 = window.IMP25; IMP25_0.sw = false; delete window.IMP25; (0, eval)(t); }, mod);
  const R = await X.p.evaluate(() => {
    let sd = 1; const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, some = (A, p) => A.filter(() => rnd() < p), pick = (A) => A[Math.floor(rnd() * A.length)], out = [];
    const go = (d, on) => { IMP25.sw = on; try { const t = tenantFromTextGrids(d.text, d.grids, "見本.xlsx"); if (on) { IMP25._.retab(t, d.grids, d.text + "\n" + d.grids.map((g) => g.map((r) => r.filter(Boolean).join(" | ")).join("\n")).join("\n")); IMP25._.priv(t); } scoreOf(t); return t; } finally { IMP25.sw = true; } };
    const note = (O, k, L) => { O[k] = O[k] || { n: 0, ex: L.join(" ⏎ ").slice(0, 300) }; O[k].n++; }, tell = (O) => Object.keys(O).sort((x, y) => O[y].n - O[x].n).slice(0, 8).map((k) => O[k].n + "回 " + k + "　例：" + O[k].ex).join("\n   ");
    { sd = 12345;
      const KV = [["会社名", "株式会社みほん食品"], ["英文社名", "Mihon Foods Co., Ltd."], ["商品名", "国産はちみつ"], ["英文商品名", "Mihon Honey"], ["カテゴリ", "食品"], ["原産国", "日本"], ["産地", "静岡県"], ["賞味期限", "製造日より12か月"], ["保存方法", "直射日光を避けて常温で保存"], ["認証", "HACCP、ISO22000"], ["最小発注数量", "240個"], ["リードタイム", "受注から3週間"], ["取引条件", "FOB 横浜"], ["支払条件", "前払い（T/T）"], ["仕出港", "横浜港"], ["内容量", "200g"], ["サイズ", "W60×H90mm"], ["重量", "320g"], ["カートン入数", "24個入り"], ["原材料", "はちみつ（国産）、柚子果汁"], ["アレルゲン", "小麦・卵"], ["アレルゲン", "なし"], ["アレルゲン", "特定原材料等28品目不使用"], ["卸価格", "800円"], ["価格", "100個 800円／500個 700円"], ["希望小売価格", "1,200円"], ["特長", "国産はちみつだけを使用"], ["進出希望国", "アメリカ、台湾"], ["JANコード", "4900000000000"], ["HSコード", "0409.00"], ["備考", "見本あり"], ["担当者", "見本 太郎"], ["電話", "03-0000-0000"], ["取引条件", "未定"], ["認証", "未取得"], ["認証", "取得予定（2027年3月）"], ["リードタイム", "要相談"], ["保存方法", "冷蔵（10℃以下）"]];
      const TB = [() => [["種類", "内容量", "卸価格（税抜）", "最低ロット"], ["柚子", "200g", "800円", "240個"], ["生姜", "200g", "850円", "240個"], ["柚子", "1kg", "3,200円", "50個"]],
       () => [["数量", "単価"], ["100個", "800円"], ["500個", "700円"]], () => [["数量", "単価", "備考"], ["100個", "800円", "税抜"], ["500個", "700円", "税抜"]],
       () => [["形態", "寸法", "重量", "入数"], ["瓶", "W60×H90mm", "320g", "24個"], ["袋", "W100×H150mm", "15g", "100個"]],
       () => [["原材料名", "配合率", "原産国"], ["はちみつ", "95%", "日本"], ["柚子果汁", "5%", "日本"]], () => [["項目", "柚子", "生姜"], ["原材料", "はちみつ・柚子果汁", "はちみつ・生姜"], ["添加物", "無添加", "無添加"], ["色", "明るい黄色", "こい黄色"]],
       () => [["成分名（INCI）", "配合率", "目的"], ["Honey", "95%", "保湿"], ["Water", "5%", "溶剤"]], () => [["栄養成分", "100gあたり", "単位"], ["エネルギー", "329", "kcal"], ["たんぱく質", "0.3", "g"], ["脂質", "0", "g"], ["炭水化物", "81.9", "g"]],
       () => [["部品", "材質", "数量"], ["本体", "ステンレス", "1"], ["ふた", "ポリプロピレン", "1"]], () => [["商品名", "卸価格", "最低ロット"], ["柚子はちみつ", "800円", "240個"], ["生姜はちみつ", "850円", "240個"], ["桃はちみつ", "900円", "240個"]],
       () => [["質問", "回答", "備考"], ["輸出の経験はありますか", "ある", ""], ["希望の国は", "アメリカ", ""], ["年間の生産量は", "10万個", ""]], () => [["日付", "作業", "担当"], ["1月10日", "打ち合わせ", "見本"], ["1月20日", "見本の発送", "見本"]],
       () => [["会社名", "住所", "電話"], ["株式会社みほん食品", "静岡県", "054-000-0000"], ["有限会社てすと製造", "愛知県", "052-000-0000"]], () => [["項目", "内容", "備考"], ["商品名", "国産はちみつ", ""], ["賞味期限", "製造日より12か月", ""], ["保存方法", "常温", ""], ["認証", "HACCP", ""]]];
      const SEN = ["お世話になっております。見本の件、ありがとうございます。", "次回は1月20日に打ち合わせをします。", "輸出は初めてです。", "工場は静岡県にあります。", "年間10万個まで作れます。"];
      const F = ["item", "co", "coEn", "itemEn", "cat", "origin", "shelf", "store", "cert", "moq", "lead", "term", "pay", "pol", "ctn", "hs", "msrp", "targets", "strengths", "allergens", "allergenNone", "priceCols", "priceRows", "dimCols", "dimRows", "compCols", "compRows"];
      const Q = {}; let n = 0, m = 0, sw = 0; const S = (v) => JSON.stringify(v === undefined ? null : v), noAl = (R) => S((R || []).filter((r) => r[0] !== "アレルゲン"));
      for (let i = 0; i < 2500; i++) {
        const kv = some(KV, 0.35).map((r) => r.slice()), tb = some(TB, 0.18).map((f) => f()), se = some(SEN, 0.3), sep = pick([" | ", " | ", "："]), grids = [], L = [];
        if (kv.length) { L.push("【商品情報】"); if (sep === " | ") grids.push(kv); kv.forEach((r) => L.push(r.join(sep))); } se.forEach((x) => L.push(x)); tb.forEach((g, j) => { grids.push(g); L.push("【表" + (j + 1) + "】"); g.forEach((r) => L.push(r.join(" | "))); });
        const d = { text: L.join("\n"), grids }, z = go(d, false), t = go(d, true), one = !(z.priceRows || []).length || String(z.priceCols) === "数量帯,単価"; n++;
        const tab = S(t.compCols) !== S(z.compCols) && (!(z.compRows || []).length || String(z.compCols) === "項目,内容,備考") && tb.some((g) => /^(?:原材料名|成分名|栄養成分|部品)/.test(g[0][0]) && S(g[0]) === S(t.compCols) && S(g.slice(1)) === noAl(t.compRows)); if (tab) sw++;
        const ds = F.filter((k) => !/^allergen/.test(k) && !(tab && /^comp/.test(k)) && S(t[k]) !== S(z[k]) && !(k === "compRows" && noAl(t[k]) === noAl(z[k])) && !(k === "compCols" && !(z.compRows || []).length) && !(/^price/.test(k) && one && (t.priceRows || []).length));
        const P = (x) => S(((x._pend || {}).prods || []).map((p) => [p.name, (p.x.priceRows || []).length])); if (P(t) !== P(z)) ds.push("確認待ち"); if (ds.length) m++; ds.forEach((k) => note(Q, k + "：" + S(z[k]).slice(0, 120) + " → " + S(t[k]).slice(0, 120), L));
      }
      out.push((m ? "× " : "○ ") + "普通の書き方の資料 " + n + "通り　狙った所のほかで値が変わった資料 " + m + "（成分の表が、資料の表そのものに替わった資料 " + sw + "）" + (m ? "\n   " + tell(Q) : "")); }
    { sd = 777;
      const KV = [["会社名", "Company", "株式会社みほん食品", "Mihon Foods Co., Ltd."], ["商品名", "Product Name", "国産はちみつ", "Mihon Honey"], ["カテゴリ", "Category", "食品", "Food"], ["原産国", "Country of Origin", "日本", "Japan"], ["賞味期限", "Shelf Life", "製造日より12か月", "12 months"], ["保存方法", "Storage", "常温で保存", "Room temperature"], ["認証", "Certification", "要確認", "To be confirmed"], ["リードタイム", "Lead Time", "確認中", "TBD"], ["最小発注数量", "MOQ", "240個", "240 pcs"], ["アレルゲン", "Allergens", "小麦、卵", "Wheat, Egg"], ["アレルゲン", "Allergens", "不使用", "None"], ["原材料", "Ingredients", "はちみつ、柚子果汁", "Honey, Yuzu juice"], ["仕入価格", "Cost Price", "¥400", "JPY 400"], ["卸価格", "Wholesale Price", "800円", "JPY 800"], ["取引条件", "Trade Terms", "FOB 横浜", "FOB Yokohama"]];
      const TB = [() => [["確認項目", "要否", "備考"], ["賞味期限の書き方", "◯", "国ごとに確かめる"], ["アレルゲン表示", "◯", "28品目"], ["成分の分析証明", "×", "要確認"], ["原産地証明書", "◯", ""]], () => [["工程", "内容", "温度"], ["1 充填", "瓶に詰める", "20℃"], ["2 検査", "目で見る", "20℃"], ["3 梱包", "箱に入れる", "20℃"]],
       () => [["栄養成分", "100gあたり", "単位"], ["エネルギー", "分析中", "kcal"], ["たんぱく質", "分析中", "g"], ["脂質", "分析中", "g"], ["炭水化物", "分析中", "g"]], () => [["種類", "内容量", "仕入価格", "卸価格", "最低ロット"], ["柚子", "200g", "400円", "800円", "240個"], ["生姜", "200g", "450円", "850円", "240個"]],
       () => [["商品コード", "商品名", "内容量", "卸価格", "希望小売価格"], ["A-1", "柚子はちみつ", "200g", "800円", "1,200円"], ["A-2", "生姜はちみつ", "200g", "850円", "1,250円"], ["A-3", "桃はちみつ", "200g", "900円", "1,300円"], ["A-4", "梨はちみつ", "200g", "950円", "1,350円"]], () => [["証明・認証", "状況", "備考"], ["HACCP", "取得済み", ""], ["ハラール", "未取得", "検討中"]], () => [["項目", "柚子", "生姜"], ["原材料", "はちみつ・柚子果汁", "はちみつ・生姜"], ["添加物", "無添加", "無添加"]]];
      const SEN = ["価格：上の金額は合計です。大箱は24個分で19,200円＝1個あたり800円です。", "仕入価格は社内だけの数字です。", "アレルゲンは次回までに確かめます。", "賞味期限は保存試験の結果で決めます。"];
      const BAD = [["shelf", /^(?:◯|×|要確認|状況|Shelf)|国ごと|months/], ["cert", /要確認|To be|状況|備考|Certif/], ["lead", /確認中|TBD|Lead/], ["store", /Storage|Room/], ["moq", /pcs|MOQ/], ["item", /Product|Honey|要確認/], ["priceRows", /仕入|400円|450円|¥400|JPY 400|19,200|合計/], ["compRows", /分析中|◯|×|充填|仕入/], ["allergens", /◯|×|Wheat|Egg|Allerg|確認|品目|None|不使用|なし/]];
      const Q = {}, off = {}; let n = 0, m = 0, w = 0;
      for (let i = 0; i < 1500; i++) {
        const kv = [["項目", "Item", "内容", "English"]].concat(some(KV, 0.45)), tb = some(TB, 0.3).map((f) => f()), se = some(SEN, 0.3), grids = [kv], L = ["【商品情報】"]; kv.forEach((r) => L.push(r.join(" | "))); se.forEach((x) => L.push(x)); tb.sort(() => rnd() - 0.5).forEach((g, j) => { grids.push(g); L.push("【表" + (j + 1) + "】"); g.forEach((r) => L.push(r.join(" | "))); });
        const d = { text: L.join("\n"), grids }, t = go(d, true), z = go(d, false), V = (x, k) => JSON.stringify(x[k] || "").replace(/^"|"$/g, ""); let b = 0; n++;
        BAD.forEach(([k, rx]) => { if (rx.test(V(z, k))) { off[k] = 1; w++; } if (rx.test(V(t, k))) { b = 1; note(Q, k + "：" + V(t, k).slice(0, 160), L); } });
        const nm = kv.some((r) => r[0] === "アレルゲン" && r[2] !== "不使用"), no = kv.some((r) => r[2] === "不使用"); if (nm !== !!(t.allergens || []).length || (!nm && no !== !!t.allergenNone)) { b = 1; note(Q, "アレルゲンの有無が合わない " + JSON.stringify([t.allergens, t.allergenNone]), L); } if (b) m++;
      }
      out.push((m ? "× " : "○ ") + "まぎらわしい資料 " + n + "通り　おかしな値が入った資料 " + m + "（直しなしの時は、おかしな値が " + w + "個）" + (m ? "\n   " + tell(Q) : "")); }
    out.push("層の記録 " + JSON.stringify({ n: IMP25.n, errs: IMP25.errs })); return out; });
  R.forEach((x) => console.log(x)); console.log("NG", R.filter((x) => /^×/.test(x)).length, "エラー記録", JSON.stringify(X.log.slice(0, 5))); await X.b.close(); process.exit(0);
})().catch((e) => { console.error("CRASH", e); process.exit(1); });
