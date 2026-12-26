# 商品リスト（1行に1商品）の試験の資料を作る（すべて作り物）。使い方：python3 mklist.py → data/list/ に資料と want.json
import json, os, shutil, datetime
from openpyxl import Workbook
from docx import Document
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "list")
shutil.rmtree(D, ignore_errors=True); os.makedirs(D)
W = {}
# 登録シートの形：列が多く、見出しが日本語・英語・単位の3行に分かれていて、下に「入力例」の行がある。2列・4列にまたがる見出しや、英語の見出しが合っていない列（商標の国に「Country of origin」）もある
#   列の並び：0 空・1 入力例の印・2 会社・3 写真・4 商品名・5 ブランド・6 型番・7 JAN・8 商標の有無・9 商標の国・10 分類・11 説明・12 最小ロット・13 小売価格・14 卸価格・15〜17 幅・長さ・高さ・18 重さ・19 入数・20 温度・21 期限・22 原産国・23 売れない国・24 その理由・25 HS・26 認証・27 OEM
ORD = [0, 1, 2, 4, 7, 5, 6, 3, 10, 11, 22, 21, 20, 13, 14, 12, 19, 15, 16, 17, 18, 25, 26, 8, 9, 23, 24, 27]      # 用紙に並べる順
def od(r): return [r[i] for i in ORD]
JA = od(["", "", "販売する会社", "写真", "商品名", "ブランド", "型番", "JANコード", "外国での商標（有無と国）", "", "分類", "商品の説明（300字まで）", "最小購入数", "小売価格（税抜き）", "卸売価格（税抜き）", "商品サイズ（幅・長さ・高さ・重さ）", "", "", "", "内容量\n（1ケースの数）", "温度の管理（℃）", "保存期間", "生産国", "売れない国とその理由", "", "HSコード\n（6けた）", "認証", "OEMの対応"])
EN = od(["", "", "", "Photo\n(link)", "Item name", "Brand", "Model", "JAN / EAN", "Trade mark\n(yes / no)", "Country of\n origin", "Group", "About the item", "Minimum order\n (MOQ)", "Retail  price \nw/o tax", " Wholesale price\nw/o tax", "Size", "", "", "Weight", "Per case", "Storage temp.", "Shelf life", "Country of origin", "Not for sale in", "Why \nnot", "HS code", "Certificates", "OEM"])
UN = od(["", "", "Selling\n company", "", "", "", "", "", "", "", "", "", "", "", "", "W (cm)", "L (cm)", "H (cm)", "kg", "", "", "", "", "", "", "", "", ""])
def ex(n, name, al, jan):
    return od(["", "入力例%d" % n, "見本食品株式会社\n\nMihon Foods", "", name, "見本ブランド", "10%d" % n, jan, "有 / Yes", "USA", "食品 / Food", "見本の説明です。\n入り数: 12枚\n賞味期限: 製造日より4ヶ月\n保存方法: すずしい所\nアレルゲン: %sを含む" % al, 100, 1799.9999999999998, 990, 10.5, 11.5, 15, 0.20499999999999999, 8, "15〜25℃で管理", "4 months", "Japan", "Singapore", "取引先がもうあるため", 1905.31, "ISO22000", "可 / Yes"])
E1, E2 = ex(1, "見本しょうゆ麺\n（Sample noodle）", "小麦、卵", "4900000000017"), ex(2, "見本クッキー\n（Sample cookies)", "乳成分、アーモンド", "4900000000024")
def row(i, name, whole, retail="", moq=40, size=(19.5, 25, 15.5), kg=1.5, case=10, shelf="180日", temp="常温 / Room temp.", hs="2106.90", ban="", why="", tm="無 / No", tmc="", cert="", mark="", detail="・国産の材料だけで作った品\n・個包装"):
    return od(["", mark, "架空食品(株)（Kakuu Foods Co., Ltd）\n生産者：架空農園(株)", "https://example.com/%d" % i, name, "架空", "", "49000000001%02d" % i, tm, tmc, "食品 / Food", detail, moq, retail, whole, size[0], size[1], size[2], kg, case, temp, shelf, "Japan", ban, why, hs, cert, "不可 / No"])
NOTE = [["", "1. 色の付いた欄を、先に書いてください。"], ["", "2. 1行に1つの商品を書いてください。"], ["", "", "", "先に書く欄"], ["", "", "", "後でもよい欄"], []]
def book(name, sheets, want, fmt=None):
    wb = Workbook(); wb.remove(wb.active)
    for t, rows in sheets:
        ws = wb.create_sheet(t)
        for r in rows: ws.append([None if v == "" else v for v in r] if r else [None])
        for ref, f in (fmt or {}).items(): ws[ref].number_format = f
    wb.save(os.path.join(D, name + ".xlsx")); W[name + ".xlsx"] = want
def docm(name, rows, want):
    d = Document(); d.add_paragraph("商品リスト"); t = d.add_table(rows=len(rows), cols=max(map(len, rows)))
    for i, r in enumerate(rows):
        for j, v in enumerate(r): t.cell(i, j).text = str(v)
    d.save(os.path.join(D, name + ".docx")); W[name + ".docx"] = want
def text(name, rows, want):
    q = lambda v: '"%s"' % str(v).replace('"', '""') if any(c in str(v) for c in ',"\n') else str(v)
    open(os.path.join(D, name + ".csv"), "w", encoding="utf-8").write("\r\n".join(",".join(q(v) for v in r) for r in rows)); W[name + ".csv"] = want
P = lambda item, **k: dict(item=item, **k)
A = [row(1, "架空の米粉めん（Rice noodle）", 72500), row(2, "架空のゆず茶", 48500, kg=1.1), row(3, "架空の干し柿", "", retail=1200, temp="15〜25℃で管理", shelf="12 months", ban="Singapore", why="取引先がもうあるため", tm="有 / Yes", tmc="Japan")]
WA = [P("架空の米粉めん（Rice noodle）", shelf="180日", size="25×19.5×15.5cm", whole="72500", msrp="", moq="40", kg="1.5", origin="Japan"), P("架空のゆず茶", shelf="180日", size="25×19.5×15.5cm", whole="48500", msrp="", kg="1.1"), P("架空の干し柿", shelf="12 months", size="25×19.5×15.5cm", whole="", msrp="1200", origin="Japan")]
book("l01_登録シート", [("商品リスト", NOTE + [JA, EN, UN, E1, E2] + A)], WA)
book("l02_登録シート_1商品", [("商品リスト", NOTE + [JA, EN, UN, E1, E2, A[0]])], WA[:1])
book("l03_入力例の行に書いた", [("商品リスト", NOTE + [JA, EN, UN, A[0][:1] + ["入力例1"] + A[0][2:], A[1][:1] + ["入力例2"] + A[1][2:]])], WA[:2])
book("l04_日本語と英語の見出し", [("商品リスト", [JA, EN] + A)], [dict(P(x["item"]), **{k: v for k, v in x.items() if k not in ("size", "kg")}) for x in WA])
S1 = ["No.", "商品名", "ブランド", "JANコード", "小売価格（円）", "卸価格（円）", "最小ロット", "幅（cm）", "奥行（cm）", "高さ（cm）", "重量（kg）", "賞味期限", "保存方法", "原産国"]
def sm(n, name, a, b, m, z, kg, sh, st="常温"): return [n, name, "架空", "49000000002%02d" % (n if isinstance(n, int) else 0), a, b, m, z[0], z[1], z[2], kg, sh, st, "日本"]
B = [sm(1, "ゆずドレッシング", 800, 480, 120, (6, 7, 20), 0.4, "12か月"), sm(2, "ゆず塩", 600, 330, 240, (5, 5, 9), 0.2, "24か月", "冷暗所")]
WB = [P("ゆずドレッシング", shelf="12か月", msrp="800", whole="480", moq="120", origin="日本", store="常温", size="7×6×20cm"), P("ゆず塩", shelf="24か月", msrp="600", whole="330", moq="240", store="冷暗所", size="5×5×9cm")]
book("l05_記入例の行", [("商品リスト", [S1, sm("記入例", "〇〇ソース", 1000, 600, 100, (5, 5, 10), 0.3, "6か月", "要冷蔵")] + B)], WB)
book("l06_見出しが1行", [("商品リスト", [S1] + B)], WB)
text("l07_登録シート", NOTE[:2] + [JA, EN, UN, E1, E2] + A, WA)
text("l08_記入例の行", [S1, sm("記入例", "〇〇ソース", 1000, 600, 100, (5, 5, 10), 0.3, "6か月", "要冷蔵")] + B, WB)
G1 = ["No.", "商品名", "JANコード", "価格（円・税抜）", "", "サイズ（mm）", "", "", "賞味期限", "保存方法", "原産国"]; G2 = ["", "", "", "小売価格", "卸価格", "縦", "横", "高さ", "", "", ""]
def gm(n, name, a, b, z, sh, st): return [n, name, "49000000003%02d" % n, a, b, z[0], z[1], z[2], sh, st, "日本"]
C = [gm(1, "黒ごまラテ", 900, 540, (60, 50, 180), "18か月", "常温"), gm(2, "抹茶ラテ", 950, 570, (60, 50, 180), "12か月", "常温")]
WC = [P("黒ごまラテ", shelf="18か月", msrp="900", whole="540", size="60×50×180mm", origin="日本"), P("抹茶ラテ", shelf="12か月", msrp="950", whole="570", size="60×50×180mm")]
book("l09_見出しが2段", [("商品リスト", [G1, G2] + C)], WC)
docm("l10_登録シート", [[S1[1]] + S1[4:7] + S1[11:], ["Product Name", "Retail Price", "Wholesale Price", "MOQ", "Shelf life", "Storage", "Country of origin"], ["記入例：〇〇ソース", 1000, 600, 100, "6か月", "要冷蔵", "日本"]] + [[r[1]] + r[4:7] + r[11:] for r in B], [{k: v for k, v in x.items() if k != "size"} for x in WB])
docm("l11_入力例の行", [["区分"] + S1[1:3] + S1[4:7] + S1[11:], ["入力例", "見本ソース", "見本", 1000, 600, 100, "6か月", "要冷蔵", "日本"]] + [["食品"] + r[1:3] + r[4:7] + r[11:] for r in B], [{k: v for k, v in x.items() if k != "size"} for x in WB])
book("l12_数の見え方", [("商品リスト", [S1[:11] + ["発売日", "原材料の割合", "原産国"], [1, "ゆずドレッシング", "架空", "4900000000201", 1799.9999999999998, 909.0909090909091, 120, 6, 7, 20, 0.20499999999999999, datetime.date(2026, 10, 1), 0.35, "日本"], [2, "ゆず塩", "架空", "4900000000202", 600, 330.5, 240, 5, 5, 9, 0.2, datetime.date(2027, 4, 1), 0.125, "日本"]])], [P("ゆずドレッシング", msrp="1800", whole="909.09", kg="0.205", all=["2026/10/1", "35%"]), P("ゆず塩", msrp="600", whole="330.5", all=["2027/4/1", "12.5%"])], {"M2": "0%", "M3": "0.0%", "E2": "#,##0", "K2": "0.000"})
M1 = ["No.", "商品名", "規格", "価格", "", "", "荷姿", "", "賞味期限"]; M2 = ["", "", "", "希望小売価格", "卸売価格", "仕入価格", "入数", "ケース重量（kg）", ""]
book("l13_仕入価格の段がある", [("商品リスト", [M1, M2, [1, "柚子こしょう", "80g", 700, 420, 260, 24, 3.2, "12か月"], [2, "青じそ味噌", "120g", 650, 390, 240, 24, 4.1, "10か月"]])], [P("柚子こしょう", msrp="700", whole="420", shelf="12か月", none=["260"]), P("青じそ味噌", msrp="650", whole="390", shelf="10か月")])
# 例の行に本当の商品を書いて、その下にも続けた（会社名が同じ）→ 3つとも商品
book("l14_入力例の行から書き始めた", [("商品リスト", NOTE + [JA, EN, UN, A[0][:1] + ["入力例1"] + A[0][2:], A[1][:1] + ["入力例2"] + A[1][2:], A[2]])], WA)
# 例の行と見分けられない（会社の列が無く、名前も普通）→ 外して、知らせる
book("l15_例の行か分からない", [("商品リスト", [S1, sm("記入例", "柚子みそ", 700, 400, 100, (5, 5, 10), 0.3, "6か月")] + B)], WB)
W["l15_例の行か分からない.xlsx"] = dict(p=WB, note="柚子みそ")
# 「サンプル」が、途中の行の区分になっている一覧：商品にはしない（元の決まり）が、原文には残す
book("l16_サンプルの行が途中にある", [("商品リスト", [["区分"] + S1[1:], ["商品"] + B[0][1:], ["サンプル", "ゆずの小袋"] + B[1][2:], ["商品"] + B[1][1:]])], WB)
W["l16_サンプルの行が途中にある.xlsx"] = dict(p=WB, keep="ゆずの小袋")
# ロットごとに行を分けた
LT = [row(1, "架空の米粉めん（Rice noodle）", 72500, moq=40), row(1, "架空の米粉めん（Rice noodle）", 68000, moq=100), row(1, "架空の米粉めん（Rice noodle）", 64000, moq=300), row(2, "架空のゆず茶", 48500, moq=20)]
LB = [r[:] if n not in (1, 2) else [v if ORD[c] in (12, 14) else "" for c, v in enumerate(r)] for n, r in enumerate(LT)]
WL = [P("架空の米粉めん（Rice noodle）", moq="40", shelf="180日", price=[["卸売価格（税抜き） 40〜", "72500"], ["卸売価格（税抜き） 100〜", "68000"], ["卸売価格（税抜き） 300〜", "64000"]]), P("架空のゆず茶", moq="20", whole="48500")]
book("l17_ロットごとの行", [("商品リスト", NOTE + [JA, EN, UN, E1, E2] + LT)], WL)
book("l18_ロットごとの行_商品名は1行目だけ", [("商品リスト", NOTE + [JA, EN, UN, E1, E2] + LB)], WL)
CL = [["商品名", "カラー", "希望小売価格", "卸価格", "最小ロット", "賞味期限", "原産国"], ["紙ナプキン", "赤", 500, 300, 100, "なし", "日本"], ["紙ナプキン", "青", 500, 300, 200, "なし", "日本"]]
book("l19_色ちがい", [("商品リスト", CL)], [P("紙ナプキン", moq="100", all=["赤"]), P("紙ナプキン", moq="200", all=["青"])])
# Word：見出しが2段で、上の段が結合されている
def docspan(name, rows, spans, want):
    d = Document(); d.add_paragraph("商品リスト"); t = d.add_table(rows=len(rows), cols=len(rows[0]))
    for i, r in enumerate(rows):
        for j, v in enumerate(r):
            if v != "": t.cell(i, j).text = str(v)
    for a, b in spans: t.cell(0, a).merge(t.cell(0, b))
    d.save(os.path.join(D, name + ".docx")); W[name + ".docx"] = want
docspan("l20_見出しが2段で結合", [G1, G2] + C, [(3, 4), (5, 7)], WC)
# 数の見え方：「General」の入った書式・日付のいろいろな書式・時刻
T = [["No.", "商品名", "JANコード", "小売価格（円）", "卸価格（円）", "最小ロット", "発売日", "改定月", "製造日", "出荷時刻", "税率", "原産国"]]
import datetime as dt
T += [[1, "ゆずドレッシング", "4900000000301", 45000, 30000, 400, dt.date(2026, 10, 1), dt.date(2026, 4, 1), dt.date(2026, 9, 30), dt.time(9, 30), 0.08, "日本"], [2, "ゆず塩", "4900000000302", 600, 330, 40000, dt.date(2027, 1, 31), dt.date(2027, 5, 1), dt.date(2026, 12, 1), dt.time(18, 0), 0.1, "日本"]]
F = {}
for n in (2, 3): F.update({"D%d" % n: 'General"円"', "E%d" % n: '#,##0"円"', "F%d" % n: 'General"個"', "G%d" % n: "mm-dd-yy", "H%d" % n: 'yyyy"年"m"月"', "I%d" % n: '[$-411]ggge"年"m"月"d"日"', "J%d" % n: "h:mm", "K%d" % n: "0%"})
book("l21_書式のいろいろ", [("商品リスト", T)], [P("ゆずドレッシング", msrp="45000", whole="30000", moq="400", all=["2026/10/1", "2026年4月", "2026/9/30", "8%"]), P("ゆず塩", msrp="600", moq="40000", all=["2027/1/31", "2027年5月", "10%"])], F)
# 12商品（1社10商品までなので、2つは入らない）→ 入っていない商品の名前を知らせる
M12 = [row(i, "見本でない菓子%02d" % i, 1000 + i) for i in range(1, 13)]
book("l22_12商品", [("商品リスト", NOTE + [JA, EN, UN, E1, E2] + M12)], [P("見本でない菓子%02d" % i, whole=str(1000 + i)) for i in range(1, 11)])
W["l22_12商品.xlsx"] = dict(p=W["l22_12商品.xlsx"], note="2件あります：見本でない菓子11・見本でない菓子12")
json.dump(W, open(os.path.join(D, "want.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("list", len(W))
