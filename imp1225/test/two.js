// 日英併記の表（項目｜Item｜内容｜English）から、値だけを拾えるか・ほかの形は変えないか・項目名の読み替えが広い時の守り（引数：アプリのフォルダ）
const L = require("./lib.js");
(async () => {
  const s = await L.serve(process.argv[2]), X = await L.open(s.url, { hook: 1 });
  const r = await X.p.evaluate(() => {
    const J = JSON.stringify, out = [], P = (x) => v54upldTextPairs(x).map((p) => [p[0], p[1]]), say = (ok, nm, got, want) => out.push((ok ? "○ " : "× ") + nm + (ok ? "" : "　出た " + J(got).slice(0, 700) + "　正 " + J(want).slice(0, 700)));
    const T = (nm, x, want) => { const got = P(x); say(J(got) === J(want), nm, got, want); };
    const same = (nm, x) => { const got = P(x); IMP25.opt.two = false; const want = P(x); IMP25.opt.two = true; say(J(got) === J(want), nm + "（変えない）", got, want); };
    const A = [["会社名", "Company", "株式会社みほん食品", "Mihon Foods Co., Ltd."], ["製造所", "Factory", "有限会社てすと製造", "Test Factory Ltd."], ["商品名", "Product Name", "国産はちみつ 柚子ブレンド", "Yuzu Blend Honey"], ["原産国", "Country of Origin", "日本", "Japan"], ["認証", "Certification", "要確認", "To be confirmed"], ["保存方法", "Storage", "直射日光を避けて常温で保存", "Store in a cool, dry place"], ["水分", "Moisture", "18%以下", "18% or less"]];
    const W = [["会社名", "株式会社みほん食品"], ["英文社名", "Mihon Foods Co., Ltd."], ["製造所", "有限会社てすと製造"], ["商品名", "国産はちみつ 柚子ブレンド"], ["英文商品名", "Yuzu Blend Honey"], ["原産国", "日本"], ["認証", "要確認"], ["保存方法", "直射日光を避けて常温で保存"], ["水分", "18%以下"]];
    const tb = (h, R, sep) => [h].concat(R).map((r) => r.map((v) => (sep === "," && /,/.test(v) ? '"' + v + '"' : v)).join(sep || " | ")).join("\n");
    T("4列の規格書", "【01_規格】\n国産はちみつ 製品規格書\n" + tb(["項目", "Item", "内容", "English"], A), W);
    T("見出しの行が無い", "【01_規格】\n" + tb([], A).trim(), W);
    T("タブ", tb(["項目", "Item", "内容", "English"], A, "\t"), W);
    T("カンマ", tb(["項目", "Item", "内容", "English"], A, ","), W);
    T("英語が先の列", tb(["Item", "項目", "English", "内容"], A.map((r) => [r[1], r[0], r[3], r[2]])), W);
    T("英語の見出しの列が無い", tb(["項目", "日本語", "English"], A.map((r) => [r[0], r[2], r[3]])), W);
    T("見出しにかっこ", tb(["項目（日本語）", "Item (English)", "内容（日本語）", "Content (English)"], A), W);
    T("備考の列", tb(["項目", "Item", "内容", "English", "備考"], A.map((r) => r.concat("社内で確認中"))), W);
    T("1行だけのシート", "【03_取引】\n最低ロット | MOQ | 240個 | 240 pcs", [["最低ロット", "240個"]]);
    T("英語の見出しのいろいろ", "最小発注数量 | Minimum Order Q'ty (MOQ) | 240個 | 240 pcs\nリードタイム | Lead time (days) | 受注から3週間 | 3 weeks\n仕出港 | Port of Loading | 横浜港 | Yokohama\nカートン入数 | Carton | 24個入り | 24 pcs per carton\n支払条件 | Payment Terms | 前払い | T/T in advance", [["最小発注数量", "240個"], ["リードタイム", "受注から3週間"], ["仕出港", "横浜港"], ["カートン入数", "24個入り"], ["支払条件", "前払い"]]);
    T("まだ書かれていない欄", tb(["項目", "Item", "内容", "English"], [["商品名", "Product Name", "はちみつ", "Honey"], ["認証", "Certification"], ["HSコード", "HS Code"]]), [["商品名", "はちみつ"], ["英文商品名", "Honey"]]);
    T("値が英字だけ", tb(["項目", "Item", "内容", "English"], [["商品名", "Product Name", "MIHON", "Mihon Lip Balm"], ["取引条件", "Trade Terms", "FOB 東京", "FOB Tokyo"], ["HSコード", "HS Code", "0409.00", "0409.00"]]), [["商品名", "MIHON"], ["英文商品名", "Mihon Lip Balm"], ["取引条件", "FOB 東京"], ["HSコード", "0409.00"]]);
    T("数字の入った英語の見出し", tb(["項目", "Item", "内容", "English"], [["アレルゲン28品目", "28 Allergens (Japan)", "不使用", "None"], ["最低ロット（24個入り）", "MOQ (24 pcs)", "240個", "240 pcs"]]), [["アレルゲン28品目", "不使用"], ["最低ロット（24個入り）", "240個"]]);
    same("数字の合わない英字は、見出しの英訳とみなさない", "容量200g | Size 7oz | 12個\n容量300g | Size 10oz | 24個");
    T("値段の段", "卸価格 | Wholesale Price | 100個 800円 | 500個 700円", [["卸価格", "100個 800円／500個 700円"]]);
    same("商品リスト", "【商品リスト】\n商品名 | Product Name | 価格 | MOQ\n柚子はちみつ | Yuzu Honey | 800円 | 240個\n生姜はちみつ | Ginger Honey | 850円 | 240個");
    same("記入表", "項目 | 内容 | 備考\n商品名 | はちみつ | 例\n最低ロット | 240個 | ケース単位\n認証 | HACCP | 取得済み");
    same("2列の表", "商品名 | Honey Bee\n荷姿 | Carton\n認証 | HACCP, ISO22000\n取引条件 | FOB"); same("英語の商品名", "商品名 | Honey Bee | 蜂蜜\nサイズ | Free Size | ブラック"); same("分類の表", "カテゴリ | 食品 | Food\n種類 | Jelly | 12個");
    same("文", "会社：株式会社みほん食品\nHello, we are a honey company, based in Tokyo.\n当社は 1950年に創業, Since 1950 の会社です。\n連絡先, info@example.com, 担当"); same("空", ""); same("寸法の表", "荷姿 | 内容量 | 外寸法 | 1箱の入数\n瓶 | 200g | W60×H90mm | 24 pcs\n小袋 | 15g | TBD | 100 pcs");
    const big = "【一覧】\n" + tb(["項目", "Item", "内容", "English"], Array.from({ length: 1300 }, (_, i) => ["工程" + i, "Step " + i, "温度" + i + "℃で記録する", "Record No." + i + " at the line"])), t0 = performance.now(); P(big); const ms = performance.now() - t0; say(ms < 400, "長い表 " + big.length + "字 " + ms.toFixed(0) + "ms", ms, "400ms より短い");
    // 項目名の読み替え（findKV）が今より広くなった時：社内だけの値段・会社名が、別の欄に入らない
    const m0 = LBL.moq.slice(), o0 = LBL.origin.slice(), K = (nm, g, k, want) => { const got = findKV([{ name: "x", grid: g }])[k]; say(got === want, "読み替え：" + nm, got === undefined ? "（無し）" : got, want === undefined ? "（無し）" : want); };
    LBL.moq.push("最低販売", "最低ロット"); LBL.origin.push("製造所");
    K("最低販売価格は最低発注にしない", [["最低販売価格", "¥400"], ["最低ロット", "240個"]], "moq", "240個"); K("最低販売価格だけ", [["最低販売価格（社内）", "¥400"]], "moq", undefined);
    K("製造所の会社名は産地にしない", [["製造所", "有限会社てすと製造"], ["製造国", "日本"]], "origin", "日本"); K("製造所の会社名だけ", [["製造所", "Test Factory Ltd."]], "origin", undefined);
    K("製造所の住所は産地のまま", [["製造所", "静岡県掛川市"]], "origin", "静岡県掛川市"); K("産地の欄に書かれた会社名はそのまま", [["製造地", "日本（株式会社みほん食品）"]], "origin", "日本（株式会社みほん食品）");
    LBL.moq.length = 0; LBL.moq.push(...m0); LBL.origin.length = 0; LBL.origin.push(...o0);
    // 外へ出す文の材料から、社内だけの値段の行を、値段が残らないように外す（22.37 は見出しとその右の1つのセルだけを外す）
    const O = (nm, x, want) => { const got = V127LRN.noCost(x); say(got === want, "外へ出す文：" + nm, got, want); };
    O("日英4列", "項目 | Item | 内容 | English\n仕入価格 | Cost Price | ¥400 | JPY 400\n卸価格 | Wholesale Price | ¥700 | JPY 700\n粗利率 | Margin | 43% | 43%\n最低販売価格 | Minimum Price | ¥650 | JPY 650\n最低ロット | MOQ | 240個 | 240 pcs", "項目 | Item | 内容 | English\n卸価格 | Wholesale Price | ¥700 | JPY 700\n最低ロット | MOQ | 240個 | 240 pcs");
    O("英語が先", "Item | 項目 | English | 内容\nCost Price | 仕入価格 | JPY 400 | ¥400\nWholesale Price | 卸価格 | JPY 700 | ¥700", "Item | 項目 | English | 内容\nWholesale Price | 卸価格 | JPY 700 | ¥700");
    O("数量ごとの横の表", "数量 | 100個 | 500個 | 1000個\n仕入価格 | ¥400 | ¥380 | ¥350\n卸価格 | ¥700 | ¥650 | ¥600", "数量 | 100個 | 500個 | 1000個\n卸価格 | ¥700 | ¥650 | ¥600");
    O("値段の段と、横に並んだ次の項目", "仕入価格 | 100個 400円 | 500個 380円 | 卸価格 | ¥700", "卸価格 | ¥700");
    O("カンマ", "項目,内容,English\n仕入価格,\"¥1,400\",\"JPY 1,400\"\n卸価格,\"¥2,700\",\"JPY 2,700\"", "項目,内容,English\n卸価格,\"¥2,700\",\"JPY 2,700\"");
    O("空白で並べた行", "商品名 はちみつ\n仕入価格 ¥400\n最低販売価格 650円\n卸価格 ¥700", "商品名 はちみつ\n卸価格 ¥700");
    O("社内だけの値段が無い表は変えない", "項目 | 内容 | 備考\n最低ロット | 240個 | ケース単位\n最小容量 | 200g | 7oz\n卸価格 | ¥700 | USD 4.80", "項目 | 内容 | 備考\n最低ロット | 240個 | ケース単位\n最小容量 | 200g | 7oz\n卸価格 | ¥700 | USD 4.80");
    out.push("層の記録 " + J({ n: IMP25.n, errs: IMP25.errs })); return out; });
  r.forEach((x) => console.log(x)); console.log("NG", r.filter((x) => /^×/.test(x)).length, "エラー記録", JSON.stringify(X.log.slice(0, 5))); await X.b.close(); process.exit(0);
})().catch((e) => { console.error("CRASH", e); process.exit(1); });
