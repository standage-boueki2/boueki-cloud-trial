# 商品リストの、見出しの言葉・並び・段の数・例の行・印の列を、くじで変えた資料を作る（全部、作り物）
# 使い方：SEED=1 N=100 python3 mklistr.py → data/listr_1/（資料と、正しい値の want.json）。試験は SEED=1 node lists.js <アプリ>
import os, json, random
from openpyxl import Workbook
from docx import Document
SEED = int(os.environ.get("SEED", "1")); N = int(os.environ.get("N", "100"))
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "listr_%d" % SEED); os.makedirs(D, exist_ok=True)
for f in os.listdir(D): os.remove(os.path.join(D, f))
R = random.Random(SEED); W = {}
C = {"co": (["会社名", "メーカー名", "販売者", "製造元", "企業名"], ["Company", "Maker", "Manufacturer", "Supplier"]), "brand": (["ブランド", "ブランド名"], ["Brand", "Brand name"]), "jan": (["JANコード", "JAN", "バーコード"], ["JAN code", "Barcode", "EAN"]),
     "sku": (["品番", "型番", "商品コード"], ["Item code", "Model No.", "SKU"]), "cat": (["カテゴリー", "分類", "商品分類"], ["Category", "Type"]), "retail": (["希望小売価格", "小売価格（税抜）", "希望小売価格（税込）", "小売価格（円）"], ["Retail price", "MSRP", "Retail Price (JPY)"]),
     "whole": (["卸価格", "卸売価格（税抜）", "卸価格（円）", "卸売価格"], ["Wholesale price", "Wholesale Price (JPY)"]), "moq": (["最小ロット", "最低発注数量", "MOQ", "最小発注数量", "最低ロット"], ["MOQ", "Minimum order", "Min. order qty"]),
     "case": (["入数", "ケース入数", "1ケース入数"], ["Qty per case", "Case pack"]), "shelf": (["賞味期限", "保存期間", "消費期限"], ["Shelf life", "Best before"]), "store": (["保存方法", "保管方法"], ["Storage", "Storage conditions"]),
     "origin": (["原産国", "生産国", "製造国"], ["Country of origin", "Origin"]), "hs": (["HSコード"], ["HS code"]), "cert": (["認証", "取得認証"], ["Certification", "Certificates"]), "note": (["備考", "特記事項"], ["Notes", "Remarks"])}
ITEM = ["商品名", "製品名", "品名", "商品名称", "商品名", "品名・規格", "商品名（日本語）", "商品名／容量", "①商品名", "取扱商品名", "提案商品", "アイテム名", "品番・品名", "製品"], ["Item name", "Product name", "Product", "Description", "Product Name (JP)", "Item"]
NM = ["ゆずドレッシング", "黒ごまラテ", "米粉めん", "干し柿", "青じそ味噌", "柚子こしょう", "ほうじ茶ラテ", "いちじくジャム", "わかめスープ", "しょうが湯"]
SZ = [["W (cm)", "D (cm)", "H (cm)"], ["幅", "奥行", "高さ"], ["幅（cm）", "奥行（cm）", "高さ（cm）"], ["W", "D", "H"], ["W/cm", "D/cm", "H/cm"], ["Width", "Depth", "Height"], ["横(cm)", "縦(cm)", "高さ(cm)"], ["W - cm", "D - cm", "H - cm"], ["幅cm", "奥行cm", "高さcm"]]
def val(k, i, v): return {"co": "架空食品株式会社", "brand": "架空", "jan": "49000000004%02d" % i, "sku": "K-%02d" % i, "cat": "食品", "retail": v["retail"], "whole": v["whole"], "moq": v["moq"], "case": v["case"], "shelf": v["shelf"], "store": v["store"], "origin": "日本", "hs": "2103.90", "cert": v["cert"], "note": v["note"]}[k]
def one(n):
    style = R.choice(["ja", "ja", "ja+en", "ja+en", "ja/en", "ja+en+u", "ja+u"]); ks = [k for k in C if R.random() < 0.72]; ks = list(dict.fromkeys(ks + ["whole", "shelf"])); R.shuffle(ks); size = R.random() < 0.7 or style.endswith("+u")
    pos = R.choice([0, 0, 1, 2]); cols = ks[:]; cols.insert(min(pos, len(cols)), "item")
    if size: cols.insert(R.randint(cols.index("item") + 1, len(cols)), "size")
    mark = R.choice(["", "", "No", "区分"]); exm = R.choice([0, 0, 1, 2]); title = R.random() < 0.3; unitrow = style.endswith("+u"); su = R.choice(SZ); flat = size and not unitrow; bare = su[0] in ("W", "幅", "Width")
    lab = {}; eng = {}
    for k in cols:
        if k == "item": lab[k], eng[k] = R.choice(ITEM[0]), R.choice(ITEM[1])
        elif k != "size": lab[k], eng[k] = R.choice(C[k][0]), R.choice(C[k][1])
    def line(f, sz, m=""):
        o = [m] if mark else []
        for k in cols: o += sz if k == "size" else [f(k)]
        return o
    big = R.choice(["サイズ（cm）", "商品サイズ（cm）"] if bare else ["サイズ", "商品サイズ", "製品サイズ（幅・奥行・高さ）", "サイズ（cm）"])
    H = []
    j = lambda k: lab[k] + " / " + eng[k] if style == "ja/en" else lab[k]
    H.append(line(j, (["%s（cm）" % x if bare and x in ("幅", "奥行", "高さ") else x + " (cm)" if bare else x for x in su] if flat else [big, "", ""]), "No." if mark == "No" else mark))
    if style.startswith("ja+en"): H.append(line(lambda k: eng[k], (["Width", "Depth", "Height"] if flat else ["Size", "", ""])))
    if unitrow: H.append(line(lambda k: "", su))
    P, V = [], []; q = R.randint(1, 4)
    for i in range(1, q + 1):
        v = dict(retail=R.choice([500, 680, 980, 1200, 1500]) + i, whole=R.choice([300, 420, 590, 760]) + i, moq=R.choice([10, 24, 100, 120, 300]) + i, case=R.choice([12, 24, 48]), shelf=R.choice(["12か月", "製造日より18か月", "180日", "2年"]), store=R.choice(["常温", "冷蔵（10℃以下）", "直射日光を避けて常温"]), cert=R.choice(["", "HACCP", "JFS-B"]), note=R.choice(["", "ギフト箱あり", "季節の品"]))
        nm = R.choice(NM) + " %d号" % i; z = [R.randint(5, 30), R.randint(5, 30), R.randint(5, 30)]
        P.append(line(lambda k: nm if k == "item" else val(k, i, v), z, i if mark == "No" else "食品" if mark == "区分" else ""))
        w = {"item": nm, "shelf": v["shelf"], "whole": str(v["whole"])}
        if "retail" in cols: w["msrp"] = str(v["retail"])
        if "moq" in cols: w["moq"] = str(v["moq"])
        if "origin" in cols: w["origin"] = "日本"
        if "store" in cols: w["store"] = v["store"]
        V.append(w)
    X = []
    for i in range(exm):
        v = dict(retail=9999, whole=8888, moq=777, case=66, shelf="99日", store="冷凍", cert="有機JAS", note="小麦・乳を含む")
        m = R.choice(["記入例", "入力例%d" % (i + 1), "例"]); nm = ("" if mark else m + "：") + "〇〇ソース"
        X.append(line(lambda k: nm if k == "item" else "見本食品株式会社" if k == "co" else "見本" if k == "brand" else val(k, 90 + i, v), [1, 2, 3], m if mark else ""))
    rows = ([["商品リスト"], []] if title else []) + H + X + P; kind = R.choice(["xlsx", "xlsx", "xlsx", "csv", "docx"]); w0 = max(map(len, rows)); f = "r%03d.%s" % (n, kind)
    if kind == "xlsx":
        wb = Workbook(); ws = wb.active; ws.title = "商品リスト"
        for r in rows: ws.append([None if v == "" else v for v in r] if r else [None])
        wb.save(os.path.join(D, f))
    elif kind == "csv":
        cq = lambda v: '"%s"' % str(v).replace('"', '""') if any(c in str(v) for c in ',"\n') else str(v)
        open(os.path.join(D, f), "w", encoding="utf-8").write("\r\n".join(",".join(cq(v) for v in r) for r in rows))
    else:
        d = Document(); rows = H + X + P; t = d.add_table(rows=len(rows), cols=w0)
        for a, r in enumerate(rows):
            for b, v in enumerate(r): t.cell(a, b).text = str(v)
        d.save(os.path.join(D, f))
    W[f] = dict(p=V, head=" ｜ ".join("/".join(str(x) for x in r if x) for r in H)[:400], style=style + ("・例%d" % exm if exm else ""))
for n in range(N): one(n)
json.dump(W, open(os.path.join(D, "want.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0); print("listr", SEED, len(W))
