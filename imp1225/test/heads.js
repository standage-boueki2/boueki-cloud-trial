// 商品リストの見出しの書き方・見出しと値が横に並ぶ用紙・商品リストではない表の試験（作り物）。使い方：node heads.js <アプリのフォルダ>
const L = require("./lib.js");
/* ① 商品名の列の見出し。どれも、商品が3つ読めること */
const V = `商品名
品名
製品名
商品
名称
品目
商品名称
製品名称
商品名（日本語）
商品名(和文)
商品名（漢字）
商品名・規格
品名・規格
品名／規格
品名・品番
品番・品名
品番／品名
商品名/容量
商品名・容量
商品名（容量）
商品名 規格
商品名　規格
商品名(内容量)
品名（規格・入数）
商品名及び規格
商品名、規格
アイテム
アイテム名
アイテム名称
取扱商品名
取扱商品
取扱品目
お取扱商品
掲載商品名
提案商品
提案商品名
ご提案商品
輸出希望商品名
輸出商品名
輸出希望商品
対象商品
対象商品名
正式商品名
正式名称
商品正式名称
商品タイトル
製品
製品（商品名）
シリーズ・商品名
ブランド・商品名
ブランド／商品名
商品名1
①商品名
★商品名
【商品名】
■商品名
商品名※
商品名*
商品名（必須）
*商品名
Product
Products
Product name
Product Name (JP)
Product Name (Japanese)
Product Name / 商品名
商品名 Product Name
商品名 (Product Name)
Item
Item name
Item Name
Item description
Description
Description of goods
Goods
Name
Name of product
Name of Product
Title
商品名\\n(Product Name)
商品名\\nProduct Name
銘柄
銘柄名
酒名
茶名
品種
品種名
メニュー名
料理名
書名
モデル名
部品名
部品名称
機種名
機種`.split("\n").map((x) => x.replace(/\\n/g, "\n"));
/* ② 商品リストではない表。商品にならないこと（表だけの資料・上に商品名などがある資料の両方） */
const T = {
  "部品表": [["部品名称", "材質", "数量", "重量", "備考"], ["本体", "ステンレス", "1", "320g", "国産"], ["ふた", "樹脂", "1", "20g", "国産"], ["ねじ", "鉄", "4", "2g", "輸入"]],
  "部品表（番号つき）": [["部品番号", "部品名", "材質", "サイズ", "数量", "重量"], ["B-1", "本体", "ステンレス", "60×60×90mm", "1", "320g"], ["B-2", "ふた", "樹脂", "60×60×5mm", "1", "20g"]],
  "見積書": [["No.", "品名・規格", "数量", "単位", "単価", "金額"], ["1", "見本の米めん 200g", "120", "個", "700", "84,000"], ["2", "送料", "1", "式", "3,000", "3,000"], ["", "合計", "", "", "", "87,000"]],
  "請求書（英語）": [["Item", "Description", "Qty", "Unit price", "Amount"], ["1", "Rice noodle 200g", "120", "700", "84,000"], ["2", "Freight", "1", "3,000", "3,000"]],
  "日程": [["Title", "日付", "場所", "担当者", "備考"], ["打ち合わせ", "1月10日", "静岡", "見本", "オンライン"], ["見本の発送", "1月20日", "静岡", "見本", "宅配便"]],
  "原料の表": [["原料名", "メーカー", "産地", "配合率", "規格", "アレルゲン"], ["米粉", "見本製粉", "静岡県", "80%", "1kg", "なし"], ["食塩", "見本塩業", "日本", "2%", "1kg", "なし"]],
  "出荷先": [["銘柄", "出荷先", "数量", "日付", "担当者"], ["コシヒカリ", "東京", "120個", "1月10日", "見本"], ["ひとめぼれ", "大阪", "240個", "1月20日", "見本"]],
  "設備": [["機種名", "メーカー", "台数", "能力", "導入年"], ["A-100", "見本機械", "2", "1,000個/日", "2020年"], ["B-200", "てすと機械", "1", "500個/日", "2022年"]],
  "検査": [["検査項目", "規格", "結果", "方法", "頻度"], ["一般生菌数", "300以下", "10以下", "培養法", "毎回"], ["水分", "14%以下", "12%", "乾燥法", "毎回"]],
  "書類": [["書類の名称", "提出先", "期限", "担当者", "備考"], ["原産地証明書", "商工会議所", "1月10日", "見本", ""], ["衛生証明書", "保健所", "1月20日", "見本", ""]],
};
/* ③ 上に商品名が書いてある資料では、「製品｜メーカー｜価格」は他社との比較とみる */
const U = { "他社との比較": [["製品", "メーカー", "内容量", "価格", "特徴", "原産国"], ["てすとめん", "てすと食品", "200g", "980円", "安い", "タイ"], ["さんぷるめん", "さんぷる食品", "250g", "1,500円", "有名", "ベトナム"]] };
(async () => {
  const s = process.env.LIVE ? { url: process.env.LIVE } : await L.serve(process.argv[2]), { b, p, log } = await L.open(s.url, {});
  const R = await p.evaluate(async ([V, T, U]) => {
    LLM.on = false; LLM.act.anthropic = false;
    const q = (v) => /[,"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v, csv = (rows) => new File([rows.map((r) => r.map(q).join(",")).join("\r\n")], "x.csv"), A = [], B = [], C = [], N = ["ゆずドレッシング", "黒ごまラテ", "米粉めん"];
    const read = async (rows) => { TENS.length = 0; TEN = null; const t = await fileToTenant(csv(rows)); return { t, P: ((t._pend || {}).prods || []).map((x) => String((x.x || x).item || "")) }; };
    for (const h of V) for (const [k, H, f] of [["", [h, "JANコード", "規格", "入数", "卸価格", "賞味期限"], (n, i) => [n, "490000000040" + i, "200g", "24", String(300 + i), "12か月"]], ["（左に番号）", ["No.", h, "内容量", "最小ロット", "希望小売価格", "保存方法"], (n, i) => [String(i), n, "200g", "24", String(500 + i), "常温"]]]) {
      const { P } = await read([H].concat(N.map((n, i) => f(n, i + 1)))); if (P.join("｜") !== N.join("｜")) A.push(h.replace(/\n/g, "⏎") + k + "　読めた商品 " + (P.join("／").slice(0, 80) || "なし"));
    }
    const K = [["商品名", "見本の米めん"], ["品番", "A-120"], ["原産国", "日本"], ["賞味期限", "12か月"], ["保存方法", "常温"], ["製造者", "見本食品株式会社"], ["入数", "24袋"], ["最小ロット", "10ケース"], ["認証", "JFS-B"], ["希望小売価格", "1200円"], ["納期", "3週間"], ["HSコード", "1902.30"]], w = { item: "見本の米めん", sku: "A-120", origin: "日本", shelf: "12か月", store: "常温", co: "見本食品株式会社", cert: "JFS-B", lead: "3週間", hs: "1902.30" };
    for (const n of [2, 3, 4, 5, 6]) for (const first of ["商品名", "商品名称", "品名・規格"]) for (const how of ["表", "文"]) {
      const Q = K.map((x, i) => (i ? x : [first, x[1]])), rows = []; for (let i = 0; i < Q.length; i += n) rows.push([].concat(...Q.slice(i, i + n)));
      TENS.length = 0; TEN = null; const t = how === "表" ? await fileToTenant(csv(rows)) : await textToTenant(rows.map((r) => r.join("\t")).join("\n"), "貼った文"); TENS.push(t); TEN = t; v54upldFromSources(t); v68pAbsorb(t);
      const bad = Object.keys(w).filter((k) => String(t[k] || "") !== w[k]).map((k) => k + "＝" + String(t[k] || "").slice(0, 30)), c = ((t._pend || {}).prods || []).length; if (bad.length || c) B.push(n + "組・" + first + "・" + how + "　商品の数 " + c + "　" + bad.join("　"));
    }
    const info = [["商品名", "見本の米めん"], ["会社名", "見本食品株式会社"], ["内容量", "200g"], ["賞味期限", "12か月"], []];
    for (const [G, ups] of [[T, [1, 0]], [U, [1]]]) for (const k of Object.keys(G)) for (const up of ups) { const { t, P } = await read((up ? info : []).concat(G[k])); if (P.length || (up && (t.item !== "見本の米めん" || t.co !== "見本食品株式会社"))) C.push(k + (up ? "（上に商品名などがある）" : "") + "　商品 " + P.join("／") + "　商品名 " + t.item + "　会社名 " + t.co); }
    return [A, B, C];
  }, [V, T, U]);
  [["商品名の見出しの書き方 " + V.length + "種類（2つの形）", R[0]], ["見出しと値が横に2〜6組並ぶ用紙 30通り", R[1]], ["商品リストではない表 " + (Object.keys(T).length * 2 + Object.keys(U).length) + "通り", R[2]]].forEach(([n, E]) => console.log((E.length ? "× " : "○ ") + n + "　違う物 " + E.length + (E.length ? "\n   " + E.slice(0, +process.env.MAX || 20).join("\n   ") : "")));
  const ng = R[0].length + R[1].length + R[2].length; console.log("NG", ng, "エラー記録", JSON.stringify(log.slice(0, 4))); await b.close(); process.exit(ng || log.length ? 1 : 0);
})().catch((e) => { console.log("CRASH", String(e.message).slice(0, 500)); process.exit(1); });
