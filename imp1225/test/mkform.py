# 記入表の試験（form.js）に使う資料を作る（全部、作り物の言葉。引数：出力のフォルダ。無ければ、このファイルの隣の data/form/）
#   a/ いろいろな形の記入表・規格書 63種類　b/ 意地の悪い形 25種類　c/ セルの結合・化粧品・記入例の列に書いた用紙 13種類　d/ 見出しと答えの書き方 75種類　f/・h/ 形をくじで変えた記入表 300通りずつ　n/ 普通の資料 300通り。want.json に、登録された時の正しい値を書く
import openpyxl, os, json, csv, io, random, re, sys
from docx import Document
from pptx import Presentation
from pptx.util import Inches
# SEED=3 のように付けると、くじの組（n・f・h・s・t）を別のくじで作る（出力は data/form_3/）
SEED = os.environ.get("SEED", "")
TOP = (sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "form" + ("_" + SEED if SEED else ""))).rstrip("/") + "/"
def rnd(n): return random.Random(int(str(n) + SEED))
def start(d):
    global D, W
    D, W = TOP + d + "/", {}; os.makedirs(D, exist_ok=True)
    for f in os.listdir(D): os.remove(D + f)
def finish():
    json.dump(W, open(D + "want.json", "w"), ensure_ascii=False, indent=0); print(D.split("/")[-2], len(W))
def book(n, sheets, want, merge=None):
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    for name, rows in sheets:
        ws = wb.create_sheet(name)
        for r in rows: ws.append([None if c == "" else c for c in r])
        for m in (merge or {}).get(name, []): ws.merge_cells(m)
    wb.save(D + n + ".xlsx"); W[n + ".xlsx"] = want
V = {"co": "株式会社みほん食品", "item": "国産はちみつ 柚子ブレンド", "cat": "食品", "origin": "日本", "shelf": "製造日より18か月", "store": "常温", "moq": "120個", "lead": "受注から3週間", "cert": "HACCP", "msrp": "¥1,200", "price": [["卸価格", "¥700"]], "al": "なし", "comp": ["原材料名：はちみつ（国産）、柚子果汁", "アレルゲン：なし"]}
R = [("会社情報", "会社名", "株式会社みほん食品"), ("会社情報", "代表者", "山田 花子"), ("商品情報", "商品名", "国産はちみつ 柚子ブレンド"), ("商品情報", "カテゴリー", "食品"), ("商品情報", "産地", "日本"), ("商品情報", "原材料名", "はちみつ（国産）、柚子果汁"), ("商品情報", "アレルゲン", "なし"), ("商品情報", "賞味期限", "製造日より18か月"), ("商品情報", "保存方法", "常温"), ("取引", "希望小売価格", "¥1,200"), ("取引", "卸価格", "¥700"), ("取引", "最小ロット", "120個"), ("取引", "リードタイム", "受注から3週間"), ("取引", "認証", "HACCP")]
EX = {"会社名": "株式会社〇〇", "代表者": "東京 太郎", "商品名": "みかんジャム", "カテゴリー": "飲料", "産地": "愛媛県", "原材料名": "みかん、砂糖", "アレルゲン": "小麦・乳", "賞味期限": "製造日より1年", "保存方法": "冷蔵", "希望小売価格": "¥500", "卸価格": "¥300", "最小ロット": "50個", "リードタイム": "60日", "認証": "有機JAS"}
ME = {"会社名": "登記の名前", "代表者": "名刺", "商品名": "書類で確認", "カテゴリー": "社内の分類", "産地": "書類で確認", "原材料名": "配合表", "アレルゲン": "ELISA法", "賞味期限": "保存試験", "保存方法": "目で見る", "希望小売価格": "価格表", "卸価格": "見積書", "最小ロット": "見積書", "リードタイム": "担当者に確認", "認証": "書類で確認"}
def w(**k): o = dict(V); o.update(k); return o
def drop(*k): return {a: b for a, b in V.items() if a not in k}
rows = lambda f: [f(g, a, b) for g, a, b in R]
# ───── a：いろいろな形
start("a")
# 1. 標準の形（備考の列）
book("a1_標準", [("記入表", [["項目", "内容", "備考"]] + rows(lambda g, a, b: [a, b, "記入の例"]))], w())
no = [r for r in R if r[1] not in ("原材料名", "アレルゲン")]
book("a2_標準_原材料なし", [("記入表", [["項目", "内容", "備考"]] + [[a, b, "確認ずみ"] for g, a, b in no])], w(al="", comp=[]))
book("a3_標準_答えが空で備考だけ", [("記入表", [["項目", "内容", "備考"]] + [[a, "" if a in ("賞味期限", "認証", "リードタイム") else b, "製造日より1年など" if a == "賞味期限" else "あれば書いてください"] for g, a, b in R])], w(shelf="", cert="", lead=""))
# 2. 番号
book("b1_番号", [("記入表", [["No.", "項目", "内容", "備考"]] + [[i + 1, a, b, ""] for i, (g, a, b) in enumerate(R)])], w())
book("b2_番号_備考なし", [("記入表", [["No.", "項目", "内容"]] + [[i + 1, a, b] for i, (g, a, b) in enumerate(R)])], w())
book("b3_番号_枝番", [("記入表", [["番号", "確認事項", "ご回答", "備考"]] + [["1-%d" % (i + 1), a, b, "確認ずみ"] for i, (g, a, b) in enumerate(R)])], w())
book("b4_番号_丸数字", [("記入表", [["#", "項目名", "内容", "メモ"]] + [["①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭"[i], a, b, ""] for i, (g, a, b) in enumerate(R)])], w())
# 3. 区分
def grp(rows):
    out, last = [], None
    for g, *r in rows: out.append([g if g != last else ""] + r); last = g
    return out
book("c1_区分", [("記入表", [["区分", "項目", "内容", "備考"]] + grp([[g, a, b, "書類で確認"] for g, a, b in R]))], w())
book("c2_区分_備考なし", [("記入表", [["区分", "項目", "内容"]] + grp([[g, a, b] for g, a, b in R]))], w())
book("c3_大項目小項目", [("記入表", [["大項目", "小項目", "記入欄", "記入例"]] + grp([[g, a, b, EX[a]] for g, a, b in R]))], w())
book("c4_番号と区分", [("記入表", [["No.", "カテゴリ", "項目", "回答", "担当者"]] + [[i + 1] + r for i, r in enumerate(grp([[g, a, b, "山田"] for g, a, b in R]))])], w())
book("c5_区分の見出しが空", [("記入表", [["", "項目", "内容", "備考"]] + grp([[g, a, b, "書類で確認"] for g, a, b in R]))], w())
book("c6_項目の見出しが2列", [("記入表", [["項目", "", "内容", "備考"]] + grp([[g, a, b, "書類で確認"] for g, a, b in R]))], w(), {"記入表": ["A1:B1"]})
book("c7_全部の行に区分", [("記入表", [["分類", "項目", "内容", "根拠"]] + [[g, a, b, ME[a]] for g, a, b in R])], w())
# 4. 検査方法・根拠など
book("d1_規格書_検査方法", [("規格書", [["項目", "規格", "検査方法"]] + [[a, b, ME[a]] for g, a, b in R])], w())
book("d2_規格書_単位と頻度", [("規格書", [["検査項目", "規格値", "単位", "検査方法", "頻度"], ["内容量", "200", "g", "重さを量る", "毎回"], ["糖度", "78", "度", "糖度計", "毎回"]] + [[a, b, "", ME[a], "年1回"] for g, a, b in R])], w())
book("d3_規格書_根拠", [("規格書", [["項目", "内容", "根拠資料"]] + [[a, b, ME[a]] for g, a, b in R])], w())
book("d4_規格書_基準と結果", [("規格書", [["項目", "内容"]] + [[a, b] for g, a, b in R if a != "原材料名"]), ("検査", [["検査項目", "基準値", "結果", "検査方法"], ["一般生菌数", "300以下", "10以下", "標準寒天培地法"], ["大腸菌群", "陰性", "陰性", "BGLB法"], ["糖度", "78度以上", "80度", "糖度計"]])], w(comp=None))
book("d5_確認者と日付", [("記入表", [["項目", "回答", "確認者", "確認日"]] + [[a, b, "山田", "2026/12/20"] for g, a, b in R])], w())
# 5. 記入例
ans = {"会社名", "商品名", "カテゴリー", "産地", "保存方法", "最小ロット"}
part = dict(shelf="", lead="", cert="", msrp="", price=[], al="", comp=[])
book("e1_記入例", [("登録シート", [["項目", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R])], w(**part))
book("e2_記入例が先", [("登録シート", [["質問", "記入例", "回答"]] + [[a, EX[a], b if a in ans else ""] for g, a, b in R])], w(**part))
book("e3_例の形", [("登録シート", [["項目", "ご記入欄", "例"]] + [[a, b if a in ans else "", "例：" + EX[a]] for g, a, b in R])], w(**part))
book("e4_必須と説明", [("登録シート", [["項目", "必須", "説明", "記入欄", "記入例"]] + [[a, "必須" if i % 2 else "任意", "分かる範囲で書いてください", b if a in ans else "", EX[a]] for i, (g, a, b) in enumerate(R)])], w(**part))
book("e5_番号と記入例", [("登録シート", [["No.", "項目", "記入例", "ご記入欄", "備考"]] + [[i + 1, a, EX[a], b if a in ans else "", ""] for i, (g, a, b) in enumerate(R)])], w(**part))
book("e6_全部答えた記入例", [("登録シート", [["項目", "記入欄", "記入例"]] + [[a, b, EX[a]] for g, a, b in R])], w())
book("e7_備考と記入例が1列", [("登録シート", [["項目", "記入欄", "備考・記入例"]] + [[a, b if a in ans else "", "例）" + EX[a]] for g, a, b in R])], w(**part))
book("e8_題が書いてある", [("登録シート", [["会社情報", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R[:2]] + [["", "", ""], ["商品情報", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R[2:]])], w(**part))
book("e9_欄の中に例", [("登録シート", [["項目", "内容"]] + [[a, b if a in ans else "例：" + EX[a]] for g, a, b in R])], w(**part))
book("e10_記入例のシート", [("記入例", [["項目", "内容"]] + [[a, EX[a]] for g, a, b in R]), ("記入用", [["項目", "内容"]] + [[a, b if a in ans else ""] for g, a, b in R])], w(**part))
book("e11_区分と記入例", [("登録シート", [["区分", "項目", "記入欄", "記入例"]] + grp([[g, a, b if a in ans else "", EX[a]] for g, a, b in R]))], w(**part))
# 6. 題・空の行で区切った物
sec = [["国産はちみつ 登録シート"], [], ["項目", "内容", "検査方法"]]; last = None
for g, a, b in R:
    if g != last: sec += ([[]] if last else []) + [["【" + g + "】"]]; last = g
    sec.append([a, b, ME[a]])
book("f1_題と空の行", [("規格書", sec)], w())
sec2 = [["国産はちみつ 登録シート"], []]; last = None
for g, a, b in R:
    if g != last: sec2 += ([[]] if last else []) + [["■" + g], ["No.", "項目", "内容", "備考"]]; last = g; k = 0
    k += 1; sec2.append([k, a, b, ""])
book("f2_題ごとに見出し", [("記入表", sec2)], w())
# 7. 記入表の下に、別の表が続く
tail = [[], ["数量", "単価", "備考"], ["100個", "¥700", "税抜"], ["500個", "¥650", "税抜"]]
book("g1_下に価格表", [("記入表", [["項目", "内容", "根拠"]] + [[a, b, ME[a]] for g, a, b in R if a != "卸価格"] + tail)], w(price=[["100個", "¥700", "税抜"], ["500個", "¥650", "税抜"]]))
tail2 = [[], ["国", "日数", "送料"], ["台湾", "5日", "¥3,000"], ["香港", "6日", "¥3,500"]]
book("g2_下に送料の表", [("記入表", [["No.", "項目", "内容", "備考"]] + [[i + 1, a, b, ""] for i, (g, a, b) in enumerate(R)] + tail2)], w())
# 8. 日本語と英語
JE = {"会社名": ("Company", "Mihon Foods Co., Ltd."), "商品名": ("Product Name", "Mihon Honey"), "賞味期限": ("Shelf Life", "18 months"), "保存方法": ("Storage", "Room temperature"), "産地": ("Origin", "Japan"), "最小ロット": ("MOQ", "120 pcs"), "認証": ("Certification", "HACCP")}
R2 = [(a, b) for g, a, b in R if a in JE]
two = {"co": V["co"], "item": V["item"], "origin": "日本", "shelf": V["shelf"], "store": "常温", "moq": "120個", "cert": "HACCP"}
book("h1_日英", [("規格書", [["項目", "Item", "内容", "English"]] + [[a, JE[a][0], b, JE[a][1]] for a, b in R2])], two)
book("h2_日英と備考", [("規格書", [["項目", "Item", "内容", "English", "備考"]] + [[a, JE[a][0], b, JE[a][1], "確認ずみ"] for a, b in R2])], two)
book("h3_番号と日英", [("規格書", [["No.", "項目", "Item", "内容", "English"]] + [[i + 1, a, JE[a][0], b, JE[a][1]] for i, (a, b) in enumerate(R2)])], two)
# 9. 左右に2組並ぶ物
lr = [["項目", "内容", "項目", "内容"]] + [[R[i][1], R[i][2], R[i + 7][1], R[i + 7][2]] for i in range(7)]
book("i1_左右2組", [("記入表", lr)], w())
lr3 = [["項目", "内容", "", "項目", "内容"]] + [[R[i][1], R[i][2], "", R[i + 7][1], R[i + 7][2]] for i in range(7)]
book("i2_左右2組_間が空く", [("記入表", lr3)], w())
# 10. 見積書・工程表・確認表（記入表ではない物）
book("j1_見積書", [("規格", [["項目", "内容"]] + [[a, b] for g, a, b in R]), ("見積", [["No.", "項目", "数量", "単価", "金額", "備考"], [1, "はちみつ 200g", 100, "¥700", "¥70,000", "税抜"], [2, "送料", 1, "¥3,000", "¥3,000", ""], [3, "合計", "", "", "¥73,000", ""]])], w(price=None))
book("j2_工程表", [("規格", [["項目", "内容"]] + [[a, b] for g, a, b in R]), ("工程", [["工程", "管理項目", "管理基準", "確認方法", "頻度"], ["受入", "原材料の温度", "10℃以下", "温度計", "毎回"], ["加熱", "温度", "60℃", "温度計", "毎回"], ["包装", "賞味期限の印字", "読める事", "目で見る", "毎回"]])], w())
# 11. 会社の情報だけ・取引の条件だけのシートが混ざる
book("k1_会社と商品のシート", [("会社", [["項目", "内容", "備考"], ["会社名", "株式会社みほん食品", ""], ["代表者", "山田 花子", ""], ["所在地", "静岡県", ""], ["設立", "1990年", ""], ["従業員数", "30名", ""]]), ("商品", [["項目", "内容"]] + [[a, b] for g, a, b in R[2:]])], w())
book("k2_会社だけ", [("会社", [["項目", "内容", "備考"], ["会社名", "株式会社みほん食品", ""], ["代表者", "山田 花子", ""], ["所在地", "静岡県", ""], ["設立", "1990年", ""], ["従業員数", "30名", ""], ["事業内容", "食品の製造", ""]])], {"co": V["co"], "comp": []})
book("k3_取引だけ", [("取引", [["項目", "内容", "備考"], ["商品名", "国産はちみつ 柚子ブレンド", ""], ["取引条件", "FOB 東京", ""], ["支払条件", "前払い", ""], ["リードタイム", "30日", ""], ["最小ロット", "120個", ""], ["仕出港", "東京港", ""]])], {"item": V["item"], "lead": "30日", "moq": "120個", "comp": []})
book("k4_成分の表が別", [("記入表", [["項目", "内容", "備考"]] + [[a, b, ""] for g, a, b in no]), ("成分", [["成分", "割合", "産地"], ["はちみつ", "95%", "日本"], ["柚子果汁", "5%", "日本"]])], w(al="", comp=["はちみつ：95%：日本", "柚子果汁：5%：日本"]))
book("k5_栄養の行", [("記入表", [["項目", "内容", "備考"]] + [[a, b, ""] for g, a, b in no] + [["エネルギー", "329kcal", "100gあたり"], ["たんぱく質", "0.3g", "100gあたり"], ["脂質", "0g", "100gあたり"]])], w(al="", comp=["エネルギー：329kcal：100gあたり", "たんぱく質：0.3g：100gあたり", "脂質：0g：100gあたり"]))
# 12. 化粧品：全成分の答えが空
C = [("会社名", "株式会社みほん化粧品", "株式会社〇〇"), ("商品名", "みほん化粧水", "さくら化粧水"), ("カテゴリー", "化粧品", "化粧品"), ("内容量", "120ml", "200ml"), ("全成分", "", "水、グリセリン、BG、フェノキシエタノール"), ("使用期限", "", "製造日より3年"), ("最小ロット", "300本", "100本")]
book("l1_化粧品", [("登録シート", [["項目", "記入欄", "記入例"]] + [list(r) for r in C])], {"co": "株式会社みほん化粧品", "item": "みほん化粧水", "moq": "300本", "shelf": "", "comp": []})
# 13. 普通の表（変わらない事）
book("m1_2列", [("商品情報", [["項目", "内容"]] + [[a, b] for g, a, b in R])], w())
book("m2_見出しなし", [("商品情報", [[a, b] for g, a, b in R])], w())
book("m3_例年", [("商品情報", [["項目", "内容"]] + [[a, "例年通り 120個" if a == "最小ロット" else b] for g, a, b in R])], w(moq="例年通り 120個"))
book("m4_商品が列", [("規格", [["項目", "柚子", "生姜", "備考"], ["原材料", "はちみつ・柚子果汁", "はちみつ・生姜", "国産"], ["添加物", "無添加", "無添加", ""], ["色", "明るい黄色", "こい黄色", ""]]), ("基本", [["項目", "内容"]] + [[a, b] for g, a, b in no])], w(al="", comp=None))
# 14. CSV・Word・PowerPoint・文
e1 = [["項目", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R]
sp = [["No.", "項目", "規格", "検査方法"]] + [[str(i + 1), a, b, ME[a]] for i, (g, a, b) in enumerate(R)]
gp = [["区分", "項目", "内容", "備考"]] + grp([[g, a, b, "書類で確認"] for g, a, b in R])
for n, T, want in (("記入例", e1, w(**part)), ("規格書", sp, w()), ("区分", gp, w())):
    with open(D + "n1_" + n + ".csv", "w", encoding="utf-8", newline="") as f: csv.writer(f).writerows(T)
    W["n1_" + n + ".csv"] = want
    d = Document(); d.add_heading("登録シート", 1); t = d.add_table(rows=0, cols=len(T[0]))
    for r in T:
        c = t.add_row().cells
        for i, v in enumerate(r): c[i].text = v
    d.add_paragraph("ご記入ありがとうございます。"); d.save(D + "n2_" + n + ".docx"); W["n2_" + n + ".docx"] = want
    p = Presentation()
    for q in range(0, len(T) - 1, 7):
        s = p.slides.add_slide(p.slide_layouts[5]); s.shapes.title.text = "登録シート"; X = [T[0]] + T[1 + q:8 + q]
        tb = s.shapes.add_table(len(X), len(T[0]), Inches(0.5), Inches(1.5), Inches(9), Inches(5)).table
        for i, r in enumerate(X):
            for j, v in enumerate(r): tb.cell(i, j).text = v
    p.save(D + "n3_" + n + ".pptx"); W["n3_" + n + ".pptx"] = want
    open(D + "n4_" + n + ".txt", "w", encoding="utf-8").write("登録シート\n" + "\n".join("\t".join(r) for r in T) + "\n"); W["n4_" + n + ".txt"] = want
finish()
# ───── b：意地の悪い形
start("b")
ans = {"会社名", "商品名", "カテゴリー", "産地", "保存方法", "最小ロット"}; part = dict(shelf="", lead="", cert="", msrp="", price=[], al="", comp=[])
def grp(rows):
    out, last = [], None
    for g, *r in rows: out.append([g if g != last else ""] + r); last = g
    return out
no = [r for r in R if r[1] not in ("原材料名", "アレルゲン")]
NU = [["栄養成分", "100gあたり", "単位"], ["エネルギー", "329", "kcal"], ["たんぱく質", "0.3", "g"], ["脂質", "0", "g"], ["炭水化物", "81.9", "g"]]
NUW = ["エネルギー：329：kcal", "たんぱく質：0.3：g", "脂質：0：g", "炭水化物：81.9：g"]
CT = [["成分", "割合", "産地"], ["はちみつ", "95%", "日本"], ["柚子果汁", "5%", "日本"]]; CTW = ["はちみつ：95%：日本", "柚子果汁：5%：日本"]
book("a1_下に栄養の表", [("規格書", [["項目", "規格", "検査方法"]] + [[a, b, ME[a]] for g, a, b in no] + [[]] + NU)], w(al="", comp=NUW))
book("a2_下に成分の表", [("規格書", [["項目", "内容", "備考"]] + [[a, b, "確認ずみ"] for g, a, b in no] + [[]] + CT)], w(al="", comp=CTW))
book("a3_題の後に成分の表", [("規格書", [["項目", "内容", "根拠"]] + [[a, b, ME[a]] for g, a, b in no] + [["■配合の割合"]] + CT)], w(al="", comp=CTW))
book("a4_下に価格表", [("規格書", [["No.", "項目", "内容", "備考"]] + [[i + 1, a, b, ""] for i, (g, a, b) in enumerate([r for r in R if r[1] != "卸価格"])] + [[], ["種類", "内容量", "卸価格", "最低ロット"], ["柚子", "200g", "¥700", "120個"], ["柚子", "1kg", "¥3,000", "24個"]])], w(price=[["柚子", "200g", "¥700", "120個"], ["柚子", "1kg", "¥3,000", "24個"]]))
# 題に印が無い・見出しの言葉に無い項目・答えの無い欄
X = [["国産はちみつ 登録シート"], ["項目", "内容", "検査方法"], ["会社について"], ["会社名", V["co"], "登記の名前"], ["社長の名前", "", ""], ["会社の自慢", "創業から同じ味を守っている", "社内の話"], ["商品について"], ["商品名", V["item"], "書類で確認"], ["カテゴリー", "食品", "社内の分類"], ["こだわり", "手作業で仕上げる", "見学"], ["お客様の声", "", ""], ["産地", "日本", "書類で確認"], ["原材料名", "はちみつ（国産）、柚子果汁", "配合表"], ["アレルゲン", "なし", "ELISA法"], ["賞味期限", V["shelf"], "保存試験"], ["保存方法", "常温", "目で見る"], ["取引について"], ["希望小売価格", "¥1,200", "価格表"], ["卸価格", "¥700", "見積書"], ["最小ロット", "120個", "見積書"], ["リードタイム", V["lead"], "担当者に確認"], ["認証", "HACCP", "書類で確認"]]
book("b1_題に印が無い", [("規格書", X)], w())
book("b2_空の行と知らない項目", [("規格書", [r if len(r) > 1 else [] for r in X[1:]])], w())
# 取引の質問（属性）の記入例
AT = [("内容量", "200g", "100ml"), ("商標取得国", "日本・台湾", "中国・韓国"), ("販売チャネル", "百貨店", "ドラッグストア"), ("OEM対応", "可能", "不可"), ("輸出実績", "台湾 2024年", "香港 2019年"), ("ターゲット国", "アメリカ", "フランス"), ("支払条件", "前払い", "後払い 60日"), ("取引条件", "FOB 東京", "CIF 上海")]
book("c1_属性の記入例_答えなし", [("登録シート", [["項目", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R] + [[a, "", e] for a, b, e in AT])], w(noex=1, **part))
book("c2_属性の例の形_答えなし", [("登録シート", [["項目", "内容"]] + [[a, b if a in ans else "例：" + EX[a]] for g, a, b in R] + [[a, "例：" + e] for a, b, e in AT])], w(noex=1, **part))
book("c3_属性の記入例_答えあり", [("登録シート", [["項目", "記入例", "記入欄"]] + [[a, EX[a], b] for g, a, b in R] + [[a, e, b] for a, b, e in AT])], w(noex=1))
book("c4_用途の例は残す", [("商品情報", [["項目", "内容"]] + [[a, b] for g, a, b in R] + [["用途", "例：ヨーグルトにかける、紅茶に入れる"], ["特徴", "香りが良い"]])], w())
# 列の位置
book("d1_A列が空", [("記入表", [["", "項目", "内容", "備考"]] + [["", a, b, "確認ずみ"] for g, a, b in R])], w())
book("d2_左右3組", [("記入表", [["項目", "内容"] * 3] + [sum([[R[i + 5 * k][1], R[i + 5 * k][2]] if i + 5 * k < len(R) else ["", ""] for k in range(3)], []) for i in range(5)])], w())
book("d3_左右2組_備考と番号", [("記入表", [["No.", "項目", "内容", "備考"] * 2] + [[i + 1, R[i][1], R[i][2], "確認ずみ", i + 8, R[i + 7][1], R[i + 7][2], "確認ずみ"] for i in range(7)])], w())
book("d4_左右2組_題と答えなし", [("記入表", [["登録シート"], [], ["項目", "内容", "項目", "内容"], ["■会社と商品"]] + [[R[i][1], R[i][2] if R[i][1] in ans else "", R[i + 7][1], R[i + 7][2] if R[i + 7][1] in ans else ""] for i in range(7)])], w(**part))
book("d5_見出しが違う2つの記入表", [("記入表", [["項目", "内容", "備考"]] + [[a, b, "確認ずみ"] for g, a, b in R[:7]] + [[], ["No.", "確認事項", "回答", "担当者"]] + [[i + 1, a, b, "山田"] for i, (g, a, b) in enumerate(R[7:])])], w())
# 価格の行がいくつもある
book("e1_数量ごとの卸価格", [("記入表", [["項目", "内容", "備考"]] + [[a, b, ""] for g, a, b in R if a != "卸価格"] + [["卸価格（100個〜）", "¥700", "税抜"], ["卸価格（500個〜）", "¥650", "税抜"]])], w(price=None))
# 単位の列
book("f1_単位の列", [("規格書", [["検査項目", "規格値", "単位", "検査方法"], ["商品名", V["item"], "", ""], ["会社名", V["co"], "", ""], ["カテゴリー", "食品", "", ""], ["賞味期限", "18", "か月", "保存試験"], ["最小ロット", "120", "個", "見積書"], ["保存方法", "常温", "", "目で見る"], ["水分", "18", "%", "乾燥法"], ["糖度", "78", "度", "糖度計"], ["一般生菌数", "300以下", "個/g", "標準寒天培地法"]])], {"co": V["co"], "item": V["item"], "shelf": "18か月", "moq": "120個", "store": "常温"})
# 工業部品・英語・化粧品
book("g1_工業部品", [("規格書", [["項目", "仕様", "測定方法"], ["会社名", "有限会社みほん金属", ""], ["商品名", "みほんねじ M6", ""], ["カテゴリー", "工業部品", ""], ["材質", "SUS304", "成績書"], ["外径", "6mm", "マイクロメータ"], ["長さ", "20mm", "ノギス"], ["表面処理", "なし", "目で見る"], ["最小ロット", "1,000本", "見積書"], ["リードタイム", "30日", "担当者に確認"]])], {"co": "有限会社みほん金属", "item": "みほんねじ M6", "moq": "1,000本", "lead": "30日"})
book("g2_英語", [("Spec", [["Item", "Specification", "Test method"], ["Company", "Mihon Foods Co., Ltd.", ""], ["Product Name", "Mihon Honey", "document"], ["Shelf Life", "18 months", "storage test"], ["Storage", "Room temperature", "visual"], ["MOQ", "120 pcs", "quotation"], ["Allergens", "None", "ELISA"]])], {"moq": "120 pcs"})
C = [("会社名", "株式会社みほん化粧品", "株式会社〇〇"), ("商品名", "みほん化粧水", "さくら化粧水"), ("カテゴリー", "化粧品", "化粧品"), ("内容量", "120ml", "200ml"), ("全成分", "水、グリセリン、プロパンジオール", "水、BG、フェノキシエタノール"), ("使用期限", "製造日より3年", "製造日より2年"), ("最小ロット", "300本", "100本")]
book("g3_化粧品_答えあり", [("登録シート", [["項目", "記入例", "記入欄"]] + [[a, e, b] for a, b, e in C])], {"co": "株式会社みほん化粧品", "item": "みほん化粧水", "moq": "300本", "noex": 1})
# 商品が列・備考つき
book("h1_商品が列_検査方法", [("規格", [["項目", "柚子", "生姜", "検査方法"], ["原材料", "はちみつ・柚子果汁", "はちみつ・生姜", "配合表"], ["糖度", "78度", "79度", "糖度計"], ["色", "明るい黄色", "こい黄色", "目で見る"]]), ("基本", [["項目", "内容"]] + [[a, b] for g, a, b in no])], w(al="", comp=None))
# 長い表
big = [["No.", "項目", "内容", "検査方法"]] + [[i + 1, a, b, ME[a]] for i, (g, a, b) in enumerate(R[:7])] + [[i + 8, "管理の項目%d" % i, "%d℃で%d分" % (60 + i % 20, 5 + i % 25), "記録表の%d番" % i] for i in range(3000)] + [[3100 + i, a, b, ME[a]] for i, (g, a, b) in enumerate(R[7:])]
book("i1_3000行", [("規格書", big)], w())
bigx = [["項目", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R] + [["質問%d" % i, "答え%d" % i if i % 3 else "", "書き方の見本%d" % i] for i in range(2000)]
book("i2_2000行の記入例", [("登録シート", bigx)], w(**part))
# Word：表がいくつも・セルが結合されている
def doc(n, blocks, want):
    d = Document()
    for b in blocks:
        if isinstance(b, str): d.add_paragraph(b); continue
        t = d.add_table(rows=0, cols=max(len(r) for r in b))
        for r in b:
            c = t.add_row().cells
            for i, v in enumerate(r): c[i].text = str(v)
    d.save(D + n + ".docx"); W[n + ".docx"] = want
doc("j1_表が3つ", ["国産はちみつ 登録シート", "■会社", [["項目", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R[:2]], "■商品", [["項目", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R[2:9]], "■取引", [["項目", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R[9:]], "記入例と同じ時は、そのまま書いてください。"], w(**part))
doc("j2_検査方法", ["規格書", [["No.", "項目", "規格", "検査方法", "頻度"]] + [[i + 1, a, b, ME[a], "年1回"] for i, (g, a, b) in enumerate(R)], "栄養成分（100gあたり）", NU], w(comp=None))
finish()
# ───── c：Word のセルの結合・化粧品・成分の表の後ろに価格の表
start("c")
def docm(n, T, merge, want, tail=()):
    d = Document(); d.add_paragraph("登録シート"); t = d.add_table(rows=0, cols=max(len(r) for r in T))
    for r in T:
        c = t.add_row().cells
        for i, v in enumerate(r): c[i].text = str(v)
    for a, b in merge: t.cell(*a).merge(t.cell(*b))
    for x in tail:
        if isinstance(x, str): d.add_paragraph(x); continue
        u = d.add_table(rows=0, cols=len(x[0]))
        for r in x:
            c = u.add_row().cells
            for i, v in enumerate(r): c[i].text = str(v)
    d.save(D + n + ".docx"); W[n + ".docx"] = want
def spans(rows):                                               # 同じ区分が続く行：[始まり, 終わり]
    out, s = [], 0
    for i in range(1, len(rows) + 1):
        if i == len(rows) or rows[i][0] != rows[s][0]: out.append((s, i - 1)); s = i
    return out
one = [[g, a, b, ME[a]] for g, a, b in R]
docm("c1_区分のセルを縦に結合", [["区分", "項目", "内容", "検査方法"]] + grp(one), [((s + 1, 0), (e + 1, 0)) for s, e in spans(one) if e > s], w())
docm("c2_項目の見出しを横に結合", [["項目", "", "内容", "備考"]] + grp(one), [((0, 0), (0, 1))] + [((s + 1, 0), (e + 1, 0)) for s, e in spans(one) if e > s], w())
ex = [[g, a, b if a in ans else "", EX[a]] for g, a, b in R]
docm("c3_結合と記入例", [["区分", "項目", "記入欄", "記入例"]] + grp(ex), [((s + 1, 0), (e + 1, 0)) for s, e in spans(ex) if e > s], w(**part))
docm("c4_記入表の後に配合と価格", [["項目", "内容", "備考"]] + [[a, b, "確認ずみ"] for g, a, b in no if a != "卸価格"], [], w(al="", comp=CTW, price=[["200g", "¥700", "120個"], ["1kg", "¥3,000", "24個"]]), ["■配合", CT, "■価格", [["内容量", "卸価格", "最低ロット"], ["200g", "¥700", "120個"], ["1kg", "¥3,000", "24個"]]])
q = Presentation(); sl = q.slides.add_slide(q.slide_layouts[5]); sl.shapes.title.text = "登録シート"; T = [["項目", "", "内容", "備考"]] + grp(one)
tb = sl.shapes.add_table(len(T), 4, Inches(0.5), Inches(1.2), Inches(9), Inches(5)).table
for i, r in enumerate(T):
    for j, v in enumerate(r): tb.cell(i, j).text = v
tb.cell(0, 0).merge(tb.cell(0, 1))
q.save(D + "c6_見出しを横に結合.pptx"); W["c6_見出しを横に結合.pptx"] = w()
docm("c7_内容のセルを横に結合", [["項目", "内容", "", "根拠"]] + [[a, b, "", ME[a]] for g, a, b in R] + [["販売先", "百貨店", "専門店", "社内の話"]], [((i, 1), (i, 2)) for i in range(len(R) + 1)], w())
docm("c8_題の行が横いっぱい", [["項目", "内容", "検査方法"], ["■会社と商品について", "", ""]] + [[a, b, ME[a]] for g, a, b in R[:9]] + [["■取引について", "", ""]] + [[a, b, ME[a]] for g, a, b in R[9:]], [((1, 0), (1, 2)), ((11, 0), (11, 2))], w())
wrong = [["項目", "記入欄", "記入例"]] + [[a, "", b] for g, a, b in R]; blank = [["項目", "記入欄", "記入例"]] + [[a, "", EX[a]] for g, a, b in R]; NONE = dict(co="", item="", cat=None, origin="", shelf="", store="", moq="", lead="", cert="", msrp="", price=[], al="", comp=[], noex=1)
book("c9_記入例の列に答えを書いた", [("登録シート", wrong)], w())
docm("c10_記入例の列に答えを書いた", wrong, [], w())
book("c11_書く前の用紙", [("登録シート", blank)], NONE)
docm("c12_書く前の用紙", blank, [], NONE)
book("c13_1枚だけ書いた用紙", [("会社", [["項目", "記入欄", "記入例"]] + [[a, b, EX[a]] for g, a, b in R[:3]]), ("取引", [["項目", "記入欄", "記入例"]] + [[a, "", {"会社名": "見本商事"}.get(a, EX[a])] for g, a, b in R[3:]])], dict(NONE, co=V["co"], item=V["item"]))
CO2 = [("会社名", "株式会社みほん化粧品"), ("商品名", "みほん化粧水"), ("カテゴリー", "化粧品"), ("内容量", "120ml"), ("アレルゲン", "なし"), ("使用期限", "製造日より3年"), ("最小ロット", "300本")]
INC = [["成分名", "配合率", "目的"], ["水", "80%", "溶剤"], ["グリセリン", "15%", "保湿"], ["BG", "5%", "保湿"]]
book("c5_化粧品_全成分の表", [("登録シート", [["No.", "項目", "内容", "検査方法"]] + [[i + 1, a, b, "書類で確認"] for i, (a, b) in enumerate(CO2)]), ("全成分", INC)], {"co": "株式会社みほん化粧品", "item": "みほん化粧水", "moq": "300本", "inci": ["水", "グリセリン", "BG"]})
finish()
# ───── d：見出しと答えの書き方 75種類（必須の印・説明の列・前回の回答・社内の欄・日本語と英語・番号の付いた見出し・選ぶ欄・見出しに書いた単位など）
start("d")
def grp(rows):
    out, last = [], None
    for g, *r in rows: out.append([g if g != last else ""] + r); last = g
    return out
ans = {"会社名", "商品名", "カテゴリー", "産地", "保存方法", "最小ロット"}; part = dict(shelf="", lead="", cert="", msrp="", price=[], al="", comp=[])
MUST = lambda i: "必須" if i % 3 else "任意"
book("01_必須が左端", [("登録シート", [["必須", "項目", "記入欄", "記入例"]] + [[MUST(i), a, b if a in ans else "", EX[a]] for i, (g, a, b) in enumerate(R)])], w(noex=1, **part))
book("02_必須任意が左端_備考", [("登録シート", [["必須／任意", "項目", "内容", "備考"]] + [[MUST(i), a, b, "確認ずみ"] for i, (g, a, b) in enumerate(R)])], w())
book("03_チェックが左端", [("登録シート", [["✓", "項目", "内容", "備考"]] + [["☑", a, b, "確認ずみ"] for g, a, b in R])], w())
book("04_番号と必須", [("登録シート", [["No.", "必須", "項目", "記入欄", "記入例"]] + [[i + 1, MUST(i), a, b if a in ans else "", EX[a]] for i, (g, a, b) in enumerate(R)])], w(noex=1, **part))
book("05_弊社コメント", [("登録シート", [["項目", "貴社ご回答", "弊社コメント"]] + [[a, b, "確認ずみ"] for g, a, b in R])], w())
book("06_確認欄", [("登録シート", [["項目", "ご記入内容", "当社確認欄"]] + [[a, b, "済"] for g, a, b in R])], w())
book("07_記入時の注意", [("登録シート", [["項目", "記入欄", "記入時の注意点"]] + [[a, b, "正式な名前を書いてください"] for g, a, b in R])], w())
book("08_記入要領", [("登録シート", [["記入項目", "記入内容", "記入要領"]] + [[a, b, "分かる範囲で書いてください"] for g, a, b in R])], w())
book("09_選択肢", [("登録シート", [["項目", "回答欄", "選択肢"]] + [[a, b, "有・無" if a in ("認証", "アレルゲン") else ""] for g, a, b in R])], w())
book("10_日本語と英語の列", [("規格書", [["項目", "日本語", "English"]] + [[a, b, JE] for (a, b), JE in zip([(a, b) for g, a, b in R if a in ("会社名", "商品名", "産地", "賞味期限", "保存方法", "最小ロット", "認証")], ["Mihon Foods Co., Ltd.", "Mihon Honey", "Japan", "18 months", "Room temperature", "120 pcs", "HACCP"])])], {"co": V["co"], "item": V["item"], "origin": "日本", "shelf": V["shelf"], "store": "常温", "moq": "120個"})
book("11_見出しに改行", [("登録シート", [["項目", "ご記入欄\n（ここに書いてください）", "記入例\n（参考）"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R])], w(noex=1, **part))
book("12_書き方の説明が上", [("登録シート", [["商品登録シート"], ["黄色のセルに書いてください。記入例は消さなくて大丈夫です。"], ["書き方の例", "会社名：株式会社〇〇"], [], ["項目", "記入欄", "記入例"]] + [[a, b if a in ans else "", EX[a]] for g, a, b in R])], w(noex=1, **part))
book("13_担当と期限と添付", [("登録シート", [["No", "項目", "内容", "添付", "期限", "担当"]] + [[i + 1, a, b, "あり" if i % 4 == 0 else "", "1/20", "山田"] for i, (g, a, b) in enumerate(R)])], w())
book("14_現状と目標", [("登録シート", [["項目", "現状", "目標", "備考"], ["輸出の売上", "0円", "500万円", "1年目"], ["取引先の数", "0社", "3社", ""]]), ("商品", [["項目", "内容"]] + [[a, b] for g, a, b in R])], w())
book("15_記入者と日付", [("登録シート", [["質問番号", "質問", "回答", "補足", "記入者", "記入日"]] + [["Q%d" % (i + 1), a, b, "", "佐藤", "2026/12/20"] for i, (g, a, b) in enumerate(R)])], w())
book("16_セルの中で改行", [("登録シート", [["項目", "内容", "検査方法"]] + [[a, "はちみつ（国産）\n柚子果汁" if a == "原材料名" else b, ME[a]] for g, a, b in R])], w(comp=None))
book("17_記入例が一番左の次", [("登録シート", [["項目", "（記入例）", "貴社記入欄", "備考"]] + [[a, EX[a], b if a in ans else "", ""] for g, a, b in R])], w(noex=1, **part))
book("18_見本というシート", [("商品情報", [["項目", "内容", "備考"]] + [[a, b, ""] for g, a, b in R]), ("見本", [["品名", "数量", "送り先"], ["はちみつ 200g", "3個", "台湾"], ["柚子ジャム 100g", "2個", "香港"]])], w())
book("19_項目が2段", [("登録シート", [["大項目", "中項目", "小項目", "内容", "備考"]] + [[g, "基本", a, b, "書類で確認"] for g, a, b in R])], w())
book("20_記入欄が2列", [("登録シート", [["項目", "記入欄1", "記入欄2", "記入例"]] + [[a, b if a in ans else "", "", EX[a]] for g, a, b in R])], w(noex=1, **part))
book("21_ステータス", [("登録シート", [["項目", "内容", "ステータス", "更新日"]] + [[a, b, "確認済み", "2026/12/20"] for g, a, b in R])], w())
book("22_重要度と理由", [("登録シート", [["項目", "重要度", "内容", "理由"]] + [[a, "高", b, "規制の確認に使う"] for g, a, b in R])], w())
book("23_例が右端で空欄が多い", [("登録シート", [["", "", "項目", "", "内容", "", "例"]] + [["", "", a, "", b if a in ans else "", "", EX[a]] for g, a, b in R])], w(noex=1, **part))
book("24_項目が英語と日本語で1セル", [("規格書", [["項目 / Item", "内容 / Details", "備考 / Remarks"]] + [[a + " / " + {"会社名": "Company", "商品名": "Product", "産地": "Origin", "賞味期限": "Shelf life", "保存方法": "Storage", "最小ロット": "MOQ"}.get(a, "Other"), b, "確認ずみ"] for g, a, b in R])], w(comp=None, al=None, price=None, cat=None))
book("25_提出書類の一覧", [("商品", [["項目", "内容"]] + [[a, b] for g, a, b in R]), ("書類", [["提出書類", "要否", "提出期限", "備考"], ["成分の分析証明", "要", "1/20", ""], ["原産地証明書", "要", "1/31", ""], ["輸出許可書", "否", "", ""]])], w())

EXP = {"会社名": "正式な会社名", "代表者": "代表者の氏名", "商品名": "包装に書いてある名前", "カテゴリー": "食品・化粧品など", "産地": "最後に加工した国", "原材料名": "多い順に全部", "アレルゲン": "特定原材料の有無", "賞味期限": "未開封での期間", "保存方法": "常温・冷蔵・冷凍", "希望小売価格": "税抜の価格", "卸価格": "1個あたり", "最小ロット": "1回の注文の最小の数", "リードタイム": "注文から出荷まで", "認証": "取っている物を全部"}
book("26_内容は説明_記入欄", [("登録シート", [["項目", "内容", "記入欄", "備考"]] + [[a, EXP[a], b, ""] for g, a, b in R])], w())
book("27_項目と質問と回答", [("ヒアリング", [["項目", "質問", "回答", "備考"]] + [[a, EXP[a] + "を教えてください", b, "確認ずみ"] for g, a, b in R])], w())
book("28_変更前と変更後", [("規格書", [["項目", "変更前", "変更後"]] + [[a, {"賞味期限": "12か月", "最小ロット": "60個", "卸価格": "¥650"}.get(a, b), b] for g, a, b in R])], w())
book("29_知らない見出しの列", [("登録シート", [["項目", "内容", "証明書の有無"]] + [[a, b, "あり" if i % 2 else "無し"] for i, (g, a, b) in enumerate(R)])], w())
book("30_リンクの列", [("登録シート", [["項目", "内容", "関連リンク"]] + [[a, b, "https://example.com/%d" % i if i % 3 == 0 else ""] for i, (g, a, b) in enumerate(R)])], w())
book("31_必須と区分", [("登録シート", [["必須", "区分", "項目", "内容", "備考"]] + [[MUST(i)] + r + ["確認ずみ"] for i, r in enumerate(grp(R))])], w())
book("32_チェックがTRUE", [("登録シート", [["確認", "項目", "内容", "備考"]] + [[i % 2 == 0, a, b, ""] for i, (g, a, b) in enumerate(R)])], w())
book("33_必須の見出しが空", [("登録シート", [["", "項目", "内容", "備考"]] + [["必須" if i % 3 == 0 else "", a, b, "確認ずみ"] for i, (g, a, b) in enumerate(R)])], w())
docm("34_必須が左端", [["必須", "項目", "内容", "備考"]] + [[MUST(i), a, b, "確認ずみ"] for i, (g, a, b) in enumerate(R)], [], w())
docm("35_内容は説明_記入欄", [["項目", "内容", "記入欄"]] + [[a, EXP[a], b] for g, a, b in R], [], w())
book("36_番号と必須と大小", [("登録シート", [["No", "必須", "大項目", "小項目", "回答", "備考"]] + [[i + 1, MUST(i)] + r + ["確認ずみ"] for i, r in enumerate(grp(R))])], w())
book("37_詳細項目", [("登録シート", [["項目", "詳細項目", "内容", "確認方法"]] + [r + ["書類で確認"] for r in grp(R)])], w())
book("38_知らない見出しだけに文字", [("登録シート", [["項目", "内容", "弊社からのお願い"]] + [[a, b if a in ans else "", "正式な書類のとおりに書いてください"] for g, a, b in R])], w(**part))
docm("39_知らない見出しだけに文字", [["項目", "内容", "弊社からのお願い"]] + [[a, b if a in ans else "", "正式な書類のとおりに書いてください"] for g, a, b in R], [], w(**part))
book("40_前回の回答", [("登録シート", [["項目", "前回回答", "今回回答"]] + [[a, {"賞味期限": "12か月", "最小ロット": "60個", "卸価格": "¥650"}.get(a, ""), b] for g, a, b in R])], w())
E2 = {"会社名": "Mihon Foods Co., Ltd.", "商品名": "Mihon Honey", "産地": "Japan", "原材料名": "Honey (Japan), yuzu juice", "アレルゲン": "None", "賞味期限": "18 months", "保存方法": "Room temperature", "最小ロット": "120 pcs", "リードタイム": "3 weeks", "認証": "HACCP"}
JW = {"co": V["co"], "item": V["item"], "origin": "日本", "shelf": V["shelf"], "store": "常温", "moq": "120個", "lead": V["lead"], "cert": "HACCP", "coEn": "Mihon Foods Co., Ltd.", "itemEn": "Mihon Honey"}
bi = lambda h, tail=(): [h] + [[a, b, E2.get(a, "")] + list(tail) for g, a, b in R]
book("k01_記入欄の日本語と英語", [("登録シート", bi(["項目", "ご記入欄（日本語）", "ご記入欄（英語）"]))], JW)
book("k02_日本語と英語と備考", [("登録シート", bi(["項目", "日本語", "英語", "備考"], ["確認ずみ"]))], JW)
book("k03_内容の和文と英文", [("登録シート", bi(["項目", "内容（和文）", "内容（英文）", "備考"], ["確認ずみ"]))], JW)
book("k04_和文と英文", [("登録シート", bi(["項目", "和文", "英文"]))], JW)
book("k05_内容と内容の英語", [("登録シート", bi(["項目", "内容", "内容（英語）", "記入例"], ["株式会社〇〇"]))], JW)
book("k06_見出しが2段", [("登録シート", [["項目", "ご記入欄", "", "備考"], ["", "日本語", "英語", ""]] + [[a, b, E2.get(a, ""), "確認ずみ"] for g, a, b in R])], JW, {"登録シート": ["B1:C1", "A1:A2", "D1:D2"]})
book("m01_番号が見出しの中", [("登録シート", [["項目", "記入欄", "記入例"]] + [["%d. %s" % (i + 1, a), b if a in ans else "", EX[a]] for i, (g, a, b) in enumerate(R)])], w(noex=1, **part))
book("m02_丸数字", [("登録シート", [["項目", "内容", "備考"]] + [["①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭"[i] + a, b, "確認ずみ"] for i, (g, a, b) in enumerate(R)])], w())
book("m03_必須の印", [("登録シート", [["項目", "内容", "備考"]] + [[a + ["（必須）", "【必須】", " *", "※"][i % 4], b, "確認ずみ"] for i, (g, a, b) in enumerate(R)])], w())
book("m04_先頭の印", [("登録シート", [["項目", "内容", "備考"]] + [[["★", "■", "・", "※"][i % 4] + a, b, "確認ずみ"] for i, (g, a, b) in enumerate(R)])], w())
book("m05_見出しの後ろの説明", [("登録シート", [["項目", "内容", "備考"]] + [[a + "\n（" + EXP[a] + "）", b, "確認ずみ"] for g, a, b in R])], w(price=[["卸価格 （1個あたり）", "¥700"]]))
book("m06_コロン付き", [("登録シート", [["項目", "内容", "備考"]] + [[a + "：", b, "確認ずみ"] for g, a, b in R])], w())
docm("m07_番号が見出しの中", [["項目", "記入欄", "記入例"]] + [["%d. %s" % (i + 1, a), b if a in ans else "", EX[a]] for i, (g, a, b) in enumerate(R)], [], w(noex=1, **part))
docm("m08_必須の印", [["項目", "内容", "備考"]] + [[a + ["（必須）", "【必須】", " *", "※"][i % 4], b, "確認ずみ"] for i, (g, a, b) in enumerate(R)], [], w())
book("s01_サイズの列", [("商品", [["項目", "内容"]] + [[a, b] for g, a, b in R]), ("荷姿", [["項目", "内容", "サイズ", "重量", "入数"], ["個装", "紙箱", "60×60×90mm", "320g", "1個"], ["外箱", "ダンボール", "400×300×200mm", "8.2kg", "24個"]])], w())
CB = {"カテゴリー": "☑食品　□化粧品　□日用品", "アレルゲン": "□あり　☑なし", "保存方法": "☑常温　□冷蔵　□冷凍", "認証": "☑HACCP　□ISO22000　□有機JAS"}
UN = {"賞味期限": ("賞味期限（か月）", 18), "最小ロット": ("最小ロット（個）", 120), "リードタイム": ("リードタイム（週間）", 3), "希望小売価格": ("希望小売価格（円）", 1200), "卸価格": ("卸価格（円）", 700)}
UW = dict(shelf="18か月", moq="120個", lead="3週間", msrp="1200円", price=[["卸価格（円）", "700円"]])
book("o01_チェックの答え", [("登録シート", [["項目", "内容", "備考"]] + [[a, CB.get(a, b), ""] for g, a, b in R])], w())
book("o02_チェックの答え_2列", [("登録シート", [["項目", "内容"]] + [[a, CB.get(a, b)] for g, a, b in R])], w())
docm("o03_チェックの答え", [["項目", "内容", "備考"]] + [[a, CB.get(a, b).replace("☑", "■"), ""] for g, a, b in R], [], w())
book("p01_見出しに単位", [("登録シート", [["項目", "内容", "備考"]] + [[UN[a][0], UN[a][1], ""] if a in UN else [a, b, ""] for g, a, b in R])], w(**UW))
book("p02_見出しに単位_2列", [("登録シート", [["項目", "内容"]] + [[UN[a][0], UN[a][1]] if a in UN else [a, b] for g, a, b in R])], w(**UW))
book("p03_単位の列", [("登録シート", [["項目", "内容", "単位", "備考"]] + [[a, UN[a][1], UN[a][0].split("（")[1][:-1], ""] if a in UN else [a, b, "", ""] for g, a, b in R])], w(**dict(UW, price=[["卸価格", "700円"]])))

NG4 = {"カテゴリー": "□食品　□化粧品　□日用品", "アレルゲン": "□あり　□なし", "保存方法": "□常温　□冷蔵　□冷凍", "認証": "□HACCP　□ISO22000　□有機JAS"}
NW = dict(cat=None, al="", store="", cert="", comp=None)
book("o04_選んでいない", [("登録シート", [["項目", "内容", "備考"]] + [[a, NG4.get(a, b), ""] for g, a, b in R])], w(**NW))
book("o05_選んでいない_2列", [("登録シート", [["項目", "内容"]] + [[a, NG4.get(a, b)] for g, a, b in R])], w(**NW))
docm("o06_選んでいない", [["項目", "内容", "備考"]] + [[a, NG4.get(a, b), ""] for g, a, b in R], [], w(**NW))
docm("o07_選んでいない_2列", [["項目", "内容"]] + [[a, NG4.get(a, b)] for g, a, b in R], [], w(**NW))
CP2 = {"カテゴリー": "（○）食品　（　）化粧品", "アレルゲン": "（　）あり　（○）なし", "保存方法": "（○）常温　（　）冷蔵　（　）冷凍", "認証": "（○）HACCP　（　）その他（　　　　）"}
book("o08_丸を付ける欄", [("登録シート", [["項目", "内容", "備考"]] + [[a, CP2.get(a, b), ""] for g, a, b in R])], w(comp=None))
CP3 = {"アレルゲン": "○あり　●なし", "保存方法": "●常温　○冷蔵　○冷凍", "認証": "●HACCP　○その他"}
book("o09_黒丸と白丸", [("登録シート", [["No.", "項目", "内容", "記入例"]] + [[i + 1, a, CP3.get(a, b), EX[a]] for i, (g, a, b) in enumerate(R)])], w(comp=None))
CP4 = {"保存方法": "☑常温\n□冷蔵\n□冷凍", "認証": "☑HACCP\n☑ISO22000\n□その他（　　　）", "アレルゲン": "□あり（　　　　　）\n☑なし"}
book("o10_チェックが縦に並ぶ", [("登録シート", [["項目", "内容", "備考"]] + [[a, CP4.get(a, b), "確認ずみ"] for g, a, b in R])], w(cert="HACCP、ISO22000", comp=None))
docm("o11_チェックが縦に並ぶ", [["項目", "内容", "備考"]] + [[a, CP4.get(a, b), "確認ずみ"] for g, a, b in R], [], w(cert="HACCP、ISO22000", comp=None))
book("p04_税抜の単位", [("登録シート", [["項目", "内容"]] + [["希望小売価格（税抜・円）", 1200] if a == "希望小売価格" else ["保存温度（℃）", 25] if a == "保存方法" else [a, b] for g, a, b in R])], w(msrp="1200円", store=None))
book("p05_横に並ぶ価格", [("登録シート", [["項目", "内容"]] + [[a, b] for g, a, b in R if a != "卸価格"]), ("価格", [["数量（個）", 100, 500, 1000], ["単価（円）", 800, 700, 650]])], w(price=None))
# ヒアリングシート：質問・聞く人のための覚え書き・答え の3列。覚え書きも質問も、商品の値にしない
HQ = [("■会社のこと",), ("はじめに、事業の内容を教えていただけますか？ふだんは何をいちばん多く売っていらっしゃいますか？（分かる範囲でかまいません）", "覚え書き甲：まず話をほぐす", "はちみつの加工と販売。社名は株式会社みほん食品です。"),
      ("よく売れている商品と、選ばれている理由を教えてください。\n・同じ売り場の商品とのちがい\n・作り始めたきっかけ", "覚え書き乙：強みを聞き出す", "柚子のはちみつ。国産だけで作っている。"), ("■海外のこと",), ("これまでに海外へ売った事はありますか？\n・じかに売ったのか、間に会社が入ったのか", "覚え書き丙：困り事を言ってもらう\nあれば深く聞く", "台湾に1回だけ"),
      ("どの国に売りたいですか？（国の名前・理由 など）", "覚え書き丁：国を決める", ""), ("■これからのこと",), ("決める方はどなたですか？", "覚え書き戊：決める人を知る", "社長"), ("次にお話しする日を決めさせてください。", "覚え書き己：約束を取る", "1月20日")]
hq = lambda f, a: [[r[0]] + ([r[1], r[2] if f else ""] if len(r) > 1 else []) for r in a]
NV = {k: "" for k in ("item", "origin", "shelf", "store", "moq", "lead", "cert", "msrp", "vol", "al")}
HW = dict(NV, co="株式会社みほん食品", cat=None, price=[], comp=[], no=["覚え書き", "教えて", "ますか"])
book("q01_ヒアリングシート", [("ヒアリングシート", [["★進め方：相手の話を先に聞く"], ["質問内容", "聞く時のポイント", "回答"]] + hq(1, HQ))], HW)
book("q02_ヒアリングシート_白紙", [("ヒアリングシート", [["質問内容", "聞く時のポイント", "回答"]] + hq(0, HQ))], dict(HW, co=""))
docm("q03_ヒアリングシート", [["質問", "ねらい", "お答え"]] + [list(r) + [""] * (3 - len(r)) for r in hq(1, HQ)], [], HW)
book("q04_ヒアリングシート_番号", [("ヒアリングシート", [["No.", "質問事項", "回答", "聞く時のポイント"]] + [[n + 1, r[0], r[2], r[1]] for n, r in enumerate(x for x in HQ if len(x) > 1)])], HW)
finish()
# ───── n・f：くじで作る
def save(n, sheets, kind):
    if kind == "xlsx":
        wb = openpyxl.Workbook(); wb.remove(wb.active)
        for name, rows in sheets:
            ws = wb.create_sheet(name[:28])
            for r in rows: ws.append([None if c == "" else c for c in r])
        wb.save(D + n + ".xlsx")
    elif kind == "csv":
        s = io.StringIO(); c = csv.writer(s)
        for name, rows in sheets:
            for r in rows: c.writerow(r)
            c.writerow([])
        open(D + n + ".csv", "w", encoding="utf-8-sig").write(s.getvalue())
    elif kind == "docx":
        doc = Document()
        for name, rows in sheets:
            doc.add_paragraph(name); buf = []
            def flush():
                if not buf: return
                t = doc.add_table(rows=0, cols=max(len(r) for r in buf))
                for r in buf:
                    c = t.add_row().cells
                    for i, v in enumerate(r): c[i].text = str(v)
                buf.clear()
            for r in rows:
                v = [x for x in r if str(x).strip()]
                if len(v) < 2:
                    flush()
                    if v: doc.add_paragraph(str(v[0]))
                else: buf.append(r)
            flush()
        doc.save(D + n + ".docx")
    return n + "." + kind
def many():
    CO = [("株式会社みほん食品", "Mihon Foods Co., Ltd."), ("有限会社てすと製作所", "Tesuto Works Co., Ltd."), ("みほん工業株式会社", "Mihon Kogyo Co., Ltd."), ("合同会社さんぷる化粧品", "Sample Cosmetics LLC")]
    IT = [("国産はちみつ", "Mihon Honey", "食品", "はちみつ（国産）、柚子果汁", "なし"), ("みほん味噌", "Mihon Miso", "食品", "大豆、米、食塩", "大豆"), ("みほん化粧水", "Mihon Lotion", "化粧品", "水、グリセリン、BG", "なし"), ("みほんねじ M6", "Mihon Screw M6", "工業部品", "ステンレス（SUS304）", ""), ("みほんクッキー", "Mihon Cookies", "食品", "小麦粉、砂糖、バター、鶏卵", "小麦・卵・乳")]
    SH = ["製造日より18か月", "製造日より12か月", "未開封で2年"]; ST = ["常温", "直射日光を避けて常温で保存", "冷蔵（10℃以下）"]; MO = ["120個", "10ケース", "500本"]; LE = ["受注から3週間", "約30日", "受注後45日"]; CE = ["HACCP", "ISO22000、HACCP", "JFS-B"]; MS = ["¥1,200", "¥980", "¥3,500"]; WH = ["¥700", "¥560", "¥2,100"]; OR = ["日本", "静岡県", "北海道"]
    def base(r):
        c, i = r.choice(CO), r.choice(IT)
        return dict(co=c[0], coEn=c[1], item=i[0], itemEn=i[1], cat=i[2], comp=i[3], al=i[4], shelf=r.choice(SH), store=r.choice(ST), moq=r.choice(MO), lead=r.choice(LE), cert=r.choice(CE), msrp=r.choice(MS), price=r.choice(WH), origin=r.choice(OR))
    LB = {"co": ["会社名", "貴社名", "会社名（正式名称）"], "coEn": ["英文社名", "会社名（英語）"], "item": ["商品名", "製品名"], "itemEn": ["英文商品名", "商品名（英語）"], "cat": ["カテゴリー", "カテゴリ", "商品カテゴリ"], "comp": ["原材料名", "原材料"], "al": ["アレルゲン"], "shelf": ["賞味期限"], "store": ["保存方法", "保管方法"], "moq": ["最小ロット", "最小発注数量", "MOQ"], "lead": ["リードタイム", "納期"], "cert": ["認証", "取得認証"], "msrp": ["希望小売価格"], "price": ["卸価格"], "origin": ["産地", "原産国"]}
    def kvs(r, v, p=0.8, need=("co", "item")):
        return [(k, r.choice(LB[k]), v[k]) for k in ("co", "coEn", "item", "itemEn", "cat", "origin", "comp", "al", "shelf", "store", "msrp", "price", "moq", "lead", "cert") if v[k] and (k in need or r.random() < p)]
    def tables(r):
        return {
         "価格表": [["種類", "内容量", "卸価格（税抜）", "最低ロット"], ["柚子", "200g", "800円", "240個"], ["生姜", "200g", "850円", "240個"], ["柚子", "1kg", "3,200円", "50個"]],
         "数量別の単価": [["数量", "単価"], ["100個", "800円"], ["500個", "700円"], ["1,000個", "650円"]],
         "荷姿": [["形態", "寸法", "重量", "入数"], ["瓶", "W60×H90mm", "320g", "24個"], ["袋", "W100×H150mm", "15g", "100個"]],
         "配合": [["原材料名", "配合率", "原産国"], ["はちみつ", "95%", "日本"], ["柚子果汁", "5%", "日本"]],
         "栄養成分": [["栄養成分", "100gあたり", "単位"], ["エネルギー", "329", "kcal"], ["たんぱく質", "0.3", "g"], ["脂質", "0", "g"], ["炭水化物", "81.9", "g"]],
         "全成分": [["成分名（INCI）", "配合率", "目的"], ["Honey", "95%", "保湿"], ["Water", "5%", "溶剤"]],
         "材質": [["部品", "材質", "数量"], ["本体", "ステンレス", "1"], ["ふた", "ポリプロピレン", "1"]],
         "商品一覧": [["商品コード", "商品名", "内容量", "卸価格", "希望小売価格"], ["A-1", "柚子はちみつ", "200g", "800円", "1,200円"], ["A-2", "生姜はちみつ", "200g", "850円", "1,250円"], ["A-3", "桃はちみつ", "200g", "900円", "1,300円"]],
         "連絡先": [["会社名", "住所", "電話"], ["株式会社みほん食品", "静岡県", "054-000-0000"], ["有限会社てすと製造", "愛知県", "052-000-0000"]],
         "日程": [["日付", "作業", "担当"], ["1月10日", "打ち合わせ", "見本"], ["1月20日", "見本の発送", "見本"]],
         "工程": [["工程", "内容", "温度"], ["1 充填", "瓶に詰める", "20℃"], ["2 検査", "目で見る", "20℃"], ["3 梱包", "箱に入れる", "20℃"]],
         "比較": [["項目", "柚子", "生姜"], ["原材料", "はちみつ・柚子果汁", "はちみつ・生姜"], ["添加物", "無添加", "無添加"], ["色", "明るい黄色", "こい黄色"]],
         "販売実績": [["国", "2024年", "2025年"], ["台湾", "1,200個", "1,500個"], ["香港", "800個", "950個"]],
         "見積": [["No.", "品名", "数量", "単価", "金額"], ["1", "国産はちみつ 200g", "120", "700", "84,000"], ["2", "送料", "1", "3,000", "3,000"]],
         "検査結果": [["検査項目", "基準値", "結果"], ["一般生菌数", "300以下", "10以下"], ["大腸菌群", "陰性", "陰性"], ["水分", "20%以下", "18%"]],
         "他社の価格": [["他社の商品", "価格", "内容量"], ["てすと蜂蜜", "1,500円", "250g"], ["さんぷる蜜", "1,800円", "300g"]]}
    SEN = ["お世話になっております。見本の件、ありがとうございます。", "次回は1月20日に打ち合わせをします。", "輸出は初めてです。", "工場は静岡県にあります。", "年間10万個まで作れます。"]
    r = rnd(1); start("n")
    for n in range(300):
        v = base(r); T = tables(r); ks = [k for k in T if r.random() < 0.16]; r.shuffle(ks); kv = kvs(r, v, 0.6); st = r.random(); sheets = []
        head = [["項目", "内容", "備考"]] if st < 0.3 else [["項目", "内容"]] if st < 0.55 else []
        rows = head + [[a, b] + ([r.choice(["", "", "確認ずみ", "書類あり"])] if st < 0.3 else []) for k, a, b in kv]
        if r.random() < 0.2: rows = [["商品の登録シート"], []] + rows
        if r.random() < 0.15: rows.insert(len(rows) // 2 + 1, [])
        if r.random() < 0.7: sheets = [("基本情報", rows)] + [(k, T[k]) for k in ks]
        else:
            for k in ks: rows = rows + [[], ["■" + k] if r.random() < 0.5 else [], *T[k]]
            sheets = [("基本情報", rows)]
        if r.random() < 0.3: sheets.insert(r.randint(0, len(sheets)), ("メモ", [[s] for s in r.sample(SEN, 2)]))
        kind = r.choice(["xlsx", "xlsx", "xlsx", "csv", "docx"]); W[save("n%03d" % n, sheets, kind)] = {"_kind": "/".join(ks), "_head": "|".join(head[0]) if head else ""}
    finish()
    # 記入表：見出しの列の並びをいろいろに変える。答えの無い欄を混ぜ、記入例・検査方法などの列には、答えではない言葉を入れる
    EX = {"co": "株式会社〇〇", "coEn": "Example Trading Inc.", "item": "みかんジャム", "itemEn": "Orange Jam", "cat": "飲料", "comp": "みかん、砂糖", "al": "そば・落花生", "shelf": "製造日より6か月", "store": "冷凍（-18℃）", "moq": "999箱", "lead": "受注から99日", "cert": "有機JAS", "msrp": "¥9,999", "price": "¥8,888", "origin": "愛媛県"}
    SIDE = {"検査方法": ["目で見る", "書類で確認", "ELISA法", "保存試験"], "根拠": ["配合表", "見積書", "登記の名前"], "担当者": ["山田", "佐藤", "鈴木"], "備考": ["", "確認ずみ", "年1回みなおす"], "頻度": ["年1回", "毎回", "ロットごと"], "優先度": ["高", "中", "低"], "必須": ["必須", "任意"], "確認日": ["2026/12/01", "2026/12/20"], "記入方法": ["分かる範囲で書いてください", "正式な名前を書いてください"], "メモ": ["", "社内で確認した"]}
    LAB = ["項目", "項目名", "確認事項", "質問", "質問事項", "記入項目", "検査項目"]; VAL = ["内容", "回答", "ご回答", "記入欄", "ご記入欄", "規格", "値", "記載内容"]; GRP = {"co": "会社", "coEn": "会社"}; TRADE = ("msrp", "price", "moq", "lead", "cert")
    # 2組め（h）：左端の必須・チェックの列、見たことの無い見出しの列、「内容（説明）｜記入欄」、日本語と英語が1つのセルにある見出し
    SIDE2 = {"証明書の有無": ["証明書あり", "証明書なし"], "関連リンク": ["", "https://example.com/a"], "弊社からのお願い": ["正式な名前でお願いします"], "選択肢": ["有・無", ""], "弊社コメント": ["", "見ました"], "確認欄": ["済"], "ステータス": ["確認済み", "対応中"], "前回回答": ["まえの値A", "まえの値B"], "変更点": ["", "まえの値と同じ"], "必要書類": ["書類の写し"], "理由": ["規制の確認に使う"], "提出方法": ["", "書類の写しを添付"], "検査方法": SIDE["検査方法"], "備考": SIDE["備考"]}
    PRE = {"必須": ["必須", "任意", ""], "必須／任意": ["必須", "任意"], "✓": ["☑", "☐"], "確認": ["○", "", "済"], "重要度": ["高", "中", "低"], "対象": ["○", "－"]}
    EN = {"項目": "Item", "項目名": "Item", "確認事項": "Item", "質問": "Question", "質問事項": "Question", "記入項目": "Item", "検査項目": "Item", "内容": "Details", "回答": "Answer", "ご回答": "Answer", "記入欄": "Your answer", "ご記入欄": "Your answer", "値": "Value", "記載内容": "Details", "備考": "Remarks"}
    def forms(tag, more):
     side0 = SIDE2 if more else SIDE; start(tag)
     for n in range(300):
        v = base(r); kv = kvs(r, v, 0.85); L, A = r.choice(LAB), r.choice(VAL if not more else [x for x in VAL if x != "規格"]); cols = ["L", "V"]; ex = r.random() < 0.45; blank = r.random() < (0.8 if ex else 0.3); hint = more and A in ("回答", "ご回答", "記入欄", "ご記入欄") and r.random() < 0.4; eng = more and r.random() < 0.25
        side = r.sample(list(side0), r.choice([0, 1, 1, 2]) if ex else r.choice([1, 1, 1, 2]))
        if ex: cols.insert(r.choice([1, 2, 2]), "X")
        for s in side: cols.insert(len(cols) if r.random() < 0.8 else 1, s)
        if hint: cols.insert(cols.index("L") + 1, "H")
        if r.random() < 0.3: cols.insert(0, "N")
        if r.random() < 0.3: cols.insert(1 if cols[0] == "N" else 0, "G")
        if more and r.random() < 0.6: cols.insert(r.choice([0, 0, cols.index("L")]), "P")
        pk = r.choice(list(PRE)) if more else ""; name = {"L": L, "V": A, "P": pk, "H": "内容", "X": r.choice(["記入例", "例", "回答例", "ご記入例"]), "N": r.choice(["No.", "番号", "#"]), "G": r.choice(["区分", "分類", "大項目"])}; miss = {k for k, a, b in kv if k not in ("co", "item") and blank and r.random() < 0.35}
        grp = lambda k: "会社" if k in ("co", "coEn") else "取引" if k in TRADE else "商品"; mg = r.random() < 0.6; last = None; rows = [[(lambda x: x + r.choice([" / ", "\n", "／"]) + EN[x] if eng and x in EN else x)(name.get(c, c)) for c in cols]]; sep = r.choice(["", "", "", "row", "title", "titles"])
        for i, (k, a, b) in enumerate(kv):
            g = grp(k)
            if sep and g != last and (last is not None or sep == "titles"): rows += [[]] if sep == "row" else [["■" + g + "について"]] if sep == "title" else [["【" + g + "】"]]
            rows.append([a if c == "L" else ("" if k in miss else b) if c == "V" else (r.choice(["", "例：", "例）"]) if n % 3 == 0 else "") + EX[k] if c == "X" else i + 1 if c == "N" else ("" if mg and g == last and not sep else g) if c == "G" else r.choice(PRE[pk]) if c == "P" else a + "を書いてください" if c == "H" else r.choice(side0[c]) for c in cols]); last = g
        T = tables(r); ks = [k for k in ("配合", "栄養成分", "荷姿", "数量別の単価", "検査結果", "日程", "連絡先", "材質") if r.random() < 0.13]; sheets = [("登録シート", rows)]
        if r.random() < 0.3: rows.insert(0, []); rows.insert(0, ["商品の登録シート"])
        for k in ks:
            if r.random() < 0.6: sheets.append((k, T[k]))
            else: rows += [[]] + ([["■" + k]] if r.random() < 0.6 else []) + T[k]
        kind = r.choice(["xlsx", "xlsx", "xlsx", "xlsx", "csv", "docx"]); have = {k for k, a, b in kv}
        w = {k: ("" if k in miss or k not in have else v[k]) for k in ("co", "item", "shelf", "store", "moq", "lead", "cert", "msrp", "origin", "coEn", "itemEn")}
        w["_al"] = "" if "al" in miss or "al" not in have else v["al"]; w["_price"] = "" if "price" in miss or "price" not in have else v["price"]; w["_comp"] = "" if "comp" in miss or "comp" not in have else v["comp"]; w["_tab"] = ks; w["_head"] = "｜".join(rows[0] if len(rows[0]) > 1 else rows[2]); w["_sep"] = sep; w["_miss"] = sorted(miss); w["_cat"] = v["cat"]
        W[save(tag + "%03d" % n, sheets, kind)] = w
     finish()
    forms("f", 0); r = rnd(7); forms("h", 1)
    # 見出しの行が無く、見出しと値が横に2〜3組並ぶ用紙（規格書・商品カルテの形）
    MORE = [("品番", "A-120"), ("JANコード", "4900000000017"), ("内容量", "200g"), ("入数", "24個"), ("商品サイズ", "60×60×90mm"), ("重量", "320g"), ("ブランド", "みほん"), ("発売日", "2026年4月"), ("ケースサイズ", "320×240×200mm"), ("担当者", "山田 花子"), ("注意事項", "高温を避ける"), ("商品コード", "A-120"), ("用途", "そのまま使う"), ("容器", "瓶")]
    def side(tag, seed):
     r = rnd(seed); start(tag)
     for n in range(300):
        v = base(r); kv = kvs(r, v, 0.85); up = r.choice([2, 2, 2, 2, 3]); gap = r.random() < 0.2; grp = r.random() < 0.4; sell = grp and r.random() < 0.4; more = r.sample(MORE, r.randint(2, 7)); wide = up * (3 if gap else 2); rows = []
        if len([1 for a, b in more if a in ("品番", "商品コード")]) > 1: more = [x for x in more if x[0] != "商品コード"]
        blank = {k for k, a, b in kv if k not in ("co", "item") and r.random() < 0.12}; many = [(k, a, "" if k in blank else b) for k, a, b in kv if not (grp and k == "co")]; top = [x for x in many if x[0] in ("item", "itemEn")]; rest = [x for x in many if x not in top] + [("", a, b) for a, b in more]; r.shuffle(rest)
        if r.random() < 0.25: top, rest = [], top + rest; r.shuffle(rest)
        pairs = top + rest; line = lambda P: sum([[a, b] + ([""] if gap else []) for a, b in P], [])
        def pad(x): return (x + [""] * wide)[:max(wide, len(x))]
        while pairs:
            k, a, b = pairs.pop(0)
            if len(b) > 12 and r.random() < 0.6: rows.append(pad([a, b])); continue      # 長い値は1行を使う
            P = [(a, b)]
            while pairs and len(P) < up: P.append(pairs.pop(0)[1:])
            rows.append(pad(line(P)))
        if grp:
            G = [("会社名" if r.random() < 0.5 else "社名", v["co"]), ("住所", "静岡県見本市1-2-3"), ("TEL", "054-000-0000")]; g0 = r.choice(["製造者", "製造元", "会社情報"]); g0 = "製造者" if g0 == "製造元" else g0; again = r.random() < 0.4
            B = [pad([g0 if i == 0 or again else "", a, b]) for i, (a, b) in enumerate(G)]
            if sell: B += [pad(["販売者" if i == 0 or again else "", a, b]) for i, (a, b) in enumerate([("社名", "てすと販売"), ("住所", "愛知県見本市4-5-6")])]
            at = r.choice([0, len(rows)]); rows[at:at] = B
        if r.random() < 0.25: rows[0] = rows[0] + [r.choice(["写真", "（写真）", "商品画像", "商品写真"])]
        head = r.choice([[], [], [["商品規格書"]], [["商品規格書", "", "作成日：2026年1月5日"]], [["商品カルテ"], []], [["製品仕様書", "", "", "第3版"], []]])
        if r.random() < 0.3: rows.insert(r.randint(1, len(rows) - 1), r.choice([[], ["■商品について"], ["【その他】"]]))
        rows = head + rows; T = tables(r); ks = [k for k in ("配合", "栄養成分", "荷姿", "数量別の単価", "検査結果", "日程", "連絡先", "材質") if r.random() < 0.1]; sheets = [("規格書", rows)]
        for k in ks:
            if r.random() < 0.6: sheets.append((k, T[k]))
            else: rows += [[], ["■" + k]] + T[k]
        kind = r.choice(["xlsx", "xlsx", "xlsx", "csv", "docx"]); have = {k for k, a, b in kv} - blank
        w = {k: v[k] if k in have else "" for k in ("co", "item", "shelf", "store", "moq", "lead", "cert", "msrp", "origin", "coEn", "itemEn")}; w["sku"] = "A-120" if any(a in ("品番", "商品コード") for a, b in more) else ""
        w["_al"] = v["al"] if "al" in have else ""; w["_price"] = v["price"] if "price" in have else ""; w["_comp"] = v["comp"] if "comp" in have else ""; w["_tab"] = ks; w["_head"] = "%d組%s%s" % (up, "・間が空き" if gap else "", "・大きな見出し" if grp else ""); w["_cat"] = v["cat"]
        W[save(tag + "%03d" % n, sheets, kind)] = w
     finish()
    side("s", 11)
    # 同じく見出しの行が無く、左に区分（1回だけ・毎行・知らない言葉）や番号がある・左の列が空・単位が別のセル
    SECW = {"item": ["商品情報", "商品概要", "基本情報", "商品"], "co": ["会社情報", "会社概要", "貴社について"], "price": ["価格", "取引条件", "価格・取引"], "q": ["品質", "品質情報", "中身のこと"], "etc": ["その他", "荷姿", "備考欄いろいろ", "物流"]}
    def lay(tag, seed):
     r = rnd(seed); start(tag)
     for n in range(300):
        v = base(r); kv = kvs(r, v, 0.85); how = r.choice(["off", "sec1", "secn", "num", "unit", "none", "sec1", "secn"]); up = r.choice([1, 1, 1, 2]); cutu = how == "unit" or r.random() < 0.15; rows = []; more = r.sample([x for x in MORE if x[0] != "商品コード"], r.randint(2, 6)); g = lambda k: "item" if k in ("item", "itemEn", "cat", "origin") else "co" if k in ("co", "coEn") else "price" if k in ("price", "msrp", "moq", "lead") else "q" if k in ("comp", "al", "shelf", "store", "cert") else "etc"
        if how == "none" and not cutu: up = 2
        blank = {k for k, a, b in kv if k not in ("co", "item") and r.random() < 0.1}; many = [(k, a, "" if k in blank else b) for k, a, b in kv] + [("", a, b) for a, b in more]
        if r.random() < 0.3: many = [many[1 if many[1][0] == "co" else 0]] + [x for x in many if x is not many[1 if many[1][0] == "co" else 0]]
        S = {k: r.choice(w) for k, w in SECW.items()}; bys = {}
        for x in many: bys.setdefault(g(x[0]), []).append(x)
        ks = list(bys); r.shuffle(ks); no = 0
        def cell(b):
            m = re.match(r"^¥([\d,]+)$", b) if cutu else None
            if m: return [m.group(1), "円"]
            m = re.match(r"^(\d+)(個|ケース|本|g|か月)$", b) if cutu else None
            return [m.group(1), m.group(2)] if m else [b, ""] if cutu else [b]
        want = {k: b for k, a, b in many if k}
        if cutu: want = {k: re.sub(r"^¥([\d,]+)$", r"\1円", b) for k, b in want.items()}
        for k0 in ks:
            L = bys[k0]; first = True
            while L:
                P = [L.pop(0)]
                if up > 1 and L and len(P[0][2]) <= 12: P.append(L.pop(0))
                row = []
                for k, a, b in P:
                    no += 1; row += ([no] if how == "num" else []) + [a] + cell(b)
                if how in ("sec1", "secn"): row = [S[k0] if first or how == "secn" else ""] + row
                if how == "off": row = [""] + row
                rows.append(row); first = False
        w0 = max(len(x) for x in rows); rows = [x + [""] * (w0 - len(x)) for x in rows]
        head = r.choice([[], [], [["商品規格書"]], [["商品カルテ"], []]]); rows = head + rows; T = tables(r); tk = [k for k in ("配合", "栄養成分", "荷姿", "数量別の単価", "検査結果", "日程", "連絡先", "材質") if r.random() < 0.1]; sheets = [("規格書", rows)] + [(k, T[k]) for k in tk]
        w = {k: want.get(k, "") for k in ("co", "item", "shelf", "store", "moq", "lead", "cert", "msrp", "origin", "coEn", "itemEn")}; w["sku"] = "A-120" if any(a == "品番" for a, b in more) else ""
        w["_al"] = want.get("al", ""); w["_price"] = want.get("price", ""); w["_comp"] = want.get("comp", ""); w["_tab"] = tk; w["_head"] = "%d組・%s%s" % (up, {"off": "左が空", "sec1": "区分", "secn": "区分を毎行", "num": "番号", "unit": "", "none": ""}[how], "・単位が別" if cutu else ""); w["_cat"] = v["cat"]
        W[save(tag + "%03d" % n, sheets, r.choice(["xlsx", "xlsx", "xlsx", "csv", "docx"]))] = w
     finish()
    lay("t", 13)
    # 直してはいけない表（見出しの行がある、ふつうの表）：14種類を、上に項目の並びがある・ない × Excel・CSV
    KV = [["商品名", "みほん米粉めん"], ["会社名", "株式会社みほん食品"], ["賞味期限", "12か月"]]
    KEEP = {
     "01荷姿": [["荷姿", "サイズ", "重量", "入数"], ["単品", "60×60×90mm", "320g", "1"], ["ケース", "320×240×200mm", "8kg", "24"], ["パレット", "1100×1100×1500mm", "400kg", "960"]],
     "02荷姿_左上が空": [["", "サイズ", "重量", "入数"], ["単品", "60×60×90mm", "320g", "1"], ["外装", "320×240×200mm", "8kg", "24"], ["パレット", "1100×1100×1500mm", "400kg", "960"]],
     "03価格": [["規格", "卸価格", "小売価格", "最小ロット"], ["200g", "700円", "1,200円", "120個"], ["1kg", "3,000円", "4,800円", "24個"]],
     "04服のサイズ": [["サイズ", "着丈", "身幅", "価格"], ["S", "65", "49", "2,000円"], ["M", "69", "52", "2,000円"], ["L", "73", "55", "2,200円"]],
     "05ほかの会社との比較": [["", "当社", "A社", "B社"], ["内容量", "200g", "250g", "180g"], ["賞味期限", "12か月", "6か月", "9か月"], ["価格", "1,200円", "980円", "1,500円"], ["産地", "日本", "タイ", "ベトナム"]],
     "06原材料": [["原材料名", "産地", "配合率"], ["米粉", "静岡県", "80%"], ["大豆粉", "北海道", "18%"], ["食塩", "日本", "2%"]],
     "07原材料_左に区分": [["原材料", "米粉", "静岡県", "80%"], ["", "大豆粉", "北海道", "18%"], ["", "食塩", "日本", "2%"]],
     "08栄養成分": [["栄養成分", "100gあたり"], ["エネルギー", "350kcal"], ["たんぱく質", "9g"], ["脂質", "1g"]],
     "09国ごとの条件": [["国", "規格", "納期"], ["米国", "FDA", "30日"], ["台湾", "TFDA", "20日"], ["香港", "なし", "10日"]],
     "10日程": [["日付", "内容", "担当者"], ["1月10日", "打ち合わせ", "見本 一郎"], ["1月20日", "見本を送る", "見本 花子"]],
     "11色とサイズ": [["色", "白", "黒", "赤"], ["サイズ", "S", "M", "L"]],
     "12連絡先": [["会社名", "住所", "電話"], ["株式会社みほん食品", "静岡県", "054-000-0000"], ["有限会社てすと製造", "愛知県", "052-000-0000"]],
     "13数量ごとの価格": [["価格", "100個", "500個", "1,000個"], ["卸価格", "800円", "750円", "700円"], ["小売価格", "1,200円", "1,200円", "1,200円"]],
     "14商品の一覧": [["品番", "商品名", "規格", "価格"], ["A-1", "米粉めん", "200g", "1,200円"], ["A-2", "米粉パスタ", "250g", "1,300円"], ["A-3", "米粉", "1kg", "900円"]]}
    start("u")
    for k, T in KEEP.items():
        for up in (0, 1):
            for kind in ("xlsx", "csv"): W[save(k + ("_上に項目" if up else ""), [("シート1", (KV + [[]] if up else []) + T)], kind)] = {}
    finish()
many()
