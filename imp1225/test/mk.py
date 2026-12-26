# 試験に使う資料を作る（全部、作り物。引数：出力のフォルダ。無ければ、このファイルの隣の data/）。要る物：openpyxl・python-pptx
import openpyxl, os, sys
D=(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),"data")).rstrip("/")+"/"; os.makedirs(D,exist_ok=True)
def book(name, sheets):
    wb=openpyxl.Workbook(); wb.remove(wb.active)
    for n,rows in sheets:
        ws=wb.create_sheet(n)
        for r in rows: ws.append(r)
    wb.save(D+name); print(name, sum(len(" | ".join(str(c) for c in r if c not in (None,"")))+1 for _,rows in sheets for r in rows))
# 商品の一覧だけの表（今までどおり規則だけで読めること）
P=[["商品名","品番","JANコード","内容量","原材料","卸価格（税抜）","希望小売価格（税込）","最小ロット","賞味期限","原産国"]]
for i in range(1,13): P.append([f"国産はちみつ 柚子ブレンド{i}号",f"HY-{100+i}",f"49012345{6000+i}",f"{100+i*10}g","はちみつ（国産）、柚子果汁",f"{500+i*30}円",f"{980+i*50}円",f"{i*12}個","製造から18か月","日本"])
book("list.xlsx",[("商品一覧",P)])
# 項目｜内容 の短い表
book("form2.xlsx",[("商品情報",[["項目","内容"],["会社名","株式会社みほん食品"],["商品名","国産はちみつ 柚子ブレンド"],["英文商品名","Yuzu Blend Honey"],["原産国","日本"],["内容量","200g"],["原材料","はちみつ（国産）、柚子果汁"],["賞味期限","製造から18か月"],["保存方法","直射日光を避けて常温で保存"],["最小発注数量","120個"],["リードタイム","受注から3週間"],["取引条件","FOB 東京"],["支払条件","前払い"],["認証","有機JAS"],["強み","国産はちみつだけを使用"],["希望する国","アメリカ、シンガポール"]])])
# 項目｜Item｜内容｜English の4列（規則だけでは読めない形）を長く
def spec(name, total):
    A=[["国産はちみつ 製品規格書",None,None,None],["項目","Item","内容","English"],["会社名","Company","株式会社みほん食品","Mihon Foods Co., Ltd."],["製造所","Factory","有限会社てすと製造","Test Factory Ltd."],["商品名","Product Name","国産はちみつ 柚子ブレンド","Yuzu Blend Honey"],["原産国","Country of Origin","日本","Japan"],["認証","Certification","要確認","To be confirmed"],["リードタイム","Lead Time","受注から3週間","3 weeks after order"],["賞味期限","Shelf Life","製造日より18か月","18 months"],["保存方法","Storage","直射日光を避けて常温で保存","Store in a cool, dry place"]]
    B=[["工程","Process","管理の内容","Control"]]; n=sum(len(" | ".join(str(c) for c in r if c))+1 for r in A); i=0
    while n<total-120:
        i+=1; r=[f"工程{i}",f"Step {i}",f"温度{60+i%20}℃で{5+i%25}分、担当者が記録表の{i}番に記入して、逸脱した時は工場長に連絡する",f"Record No.{i} at {60+i%20} C for {5+i%25} min"]; B.append(r); n+=len(" | ".join(r))+1
    C=[["最低ロット","MOQ","240個（後ろのシートだけに書いてある値）","240 pcs"],["最後の行の印","END","ZZZ-END","ZZZ-END"]]
    book(name,[("01_規格",A),("02_工程",B),("03_取引",C)])
spec("long20k.xlsx",20000); spec("long45k.xlsx",45000); spec("long120k.xlsx",120000)
# 登録済みの商品に足す資料（登録と違う値・表は今より多い行）
book("add.xlsx",[("規格",[["項目","Item","内容","English"],["会社名","Company","株式会社みほん食品","Mihon Foods Co., Ltd."],["商品名","Product Name","国産はちみつ 柚子ブレンド","Yuzu Blend Honey"],["賞味期限","Shelf Life","製造日より24か月","24 months"],["最低ロット","MOQ","360個","360 pcs"],["保存方法","Storage","冷暗所で保存","Store in a cool dark place"],["仕出港","Port of Loading","横浜港","Yokohama"],["検査","Test","一般生菌数 300以下","TPC under 300"],["カートン入数","Carton","24個入り","24 pcs per carton"]])])
open(D+"memo.txt","w",encoding="utf-8").write("打ち合わせのメモ\n・商品は国産はちみつ 柚子ブレンド。\n・会社：株式会社みほん食品\n・最低ロットは、前の資料の120個ではなく240個に決まった（12/20の回答）。\n・支払いは前払い。\n"+"".join(f"・話した事{i}：展示会で{i}番目の相手と名刺を交換した。\n" for i in range(1,420))+"・最後の行の印 ZZZ-END\n"); print("memo.txt", os.path.getsize(D+"memo.txt"))
open(D+"list_sjis.csv","wb").write("\r\n".join(",".join(str(c).replace(",","、") for c in r) for r in P).encode("cp932"))

# 登録用の表の形（項目｜内容 ＋ 価格表・寸法・成分のシート）。規則だけで読めて、AI を呼ばないこと
book("form.xlsx",[("商品情報",[["項目","内容"],["会社名","株式会社みほん食品"],["英文社名","Mihon Foods Co., Ltd."],["商品名","国産はちみつ（柚子・生姜・プレーン）"],["英文商品名","Mihon Honey"],["カテゴリー","食品"],["原産国","日本"],["HSコード","0409.00"],["賞味期限","製造日より18か月"],["保存方法","直射日光を避けて常温で保存"],["最小発注数量","240個"],["リードタイム","受注から3週間"],["取引条件","FOB 東京"],["支払条件","前払い"],["認証","要確認"],["強み","国産はちみつだけを使用"],["希望する国","アメリカ、シンガポール"]]),
 ("価格表",[["種類","形","卸価格（税抜・円）","最低ロット","最低ロットの金額（税抜・円）"]]+[[k,"瓶 200g",f"{800+i*50}円／瓶","240個",f"{(800+i*50)*240:,}円"] for i,k in enumerate(["柚子","生姜","プレーン"])]),
 ("寸法・荷姿",[["荷姿","内容量","外寸法","1箱の入数","外箱"],["瓶","200g","直径60×高さ90mm","24個","60サイズ"],["小袋","15g","確認中","100個","30サイズ"]]),
 ("規格",[["項目","柚子","生姜","プレーン"],["原材料","はちみつ、柚子果汁","はちみつ、生姜","はちみつ"],["糖度","78度","78度","80度"]])])
# PDF（1ページ・英字だけ。中身は AI のまねの答えを使うので、形だけでよい）
def pdf(name, lines):
    tx="BT /F1 12 Tf 50 780 Td 16 TL "+" ".join("("+l.replace("(","").replace(")","")+") Tj T*" for l in lines)+" ET"
    ob=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",f"<< /Length {len(tx)} >>\nstream\n{tx}\nendstream","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    b=b"%PDF-1.4\n"; at=[]
    for i,o in enumerate(ob): at.append(len(b)); b+=f"{i+1} 0 obj\n{o}\nendobj\n".encode("latin-1")
    x=len(b); b+=(f"xref\n0 {len(ob)+1}\n0000000000 65535 f \n"+"".join(f"{a:010d} 00000 n \n" for a in at)+f"trailer\n<< /Size {len(ob)+1} /Root 1 0 R >>\nstartxref\n{x}\n%%EOF\n").encode("latin-1")
    open(D+name,"wb").write(b); print(name,len(b))
pdf("03_検査報告書.pdf",["Test Report","Sample: Yuzu Blend Honey","Total plate count: 300 or less"]); pdf("04_工程の記録.pdf",["Process record","Step 1: 60 C for 5 min"])
# PowerPoint（5,000字を超える文）
from pptx import Presentation
P=Presentation()
for k in range(1,13):
    q=P.slides.add_slide(P.slide_layouts[1]); q.shapes.title.text=f"国産はちみつ 柚子ブレンド {k}"
    q.placeholders[1].text="\n".join(f"{k}-{i}：国産はちみつの売り場の様子と、試食会で聞いたお客様の感想をここに書いておく（{i}番目）" for i in range(1,12))
P.save(D+"02_営業資料.pptx"); print("02_営業資料.pptx")

# 商品リスト（18列。仕入価格・備考には、後で探せる印 ZCOST…・ZMEMO… を入れる）
import csv
H=["品番","商品名","英語商品名","カテゴリ","内容量","希望小売価格","卸価格","仕入価格","最小ロット","OEM最小ロット","商標取得国","販売チャネル","導入実績","販売禁止国","賞味期限","保存方法","特徴","備考"]
def item(i): return [f"HN-{i:03d}",f"国産はちみつ 味{i}番",f"Domestic Honey No.{i}","食品",f"{100+i}g",f"¥{1200+i}",f"¥{700+i}",f"¥{400+i}（ZCOST{i:03d}）",f"{24*(i%5+1)}個",f"{1000+i*100}個","日本・アメリカ","百貨店・自社EC","国内のホテル 20施設","中国・韓国","製造日より18か月","常温","国産の原料だけを使い、香りを残す低い温度で仕上げた、贈り物にも使いやすい品です。",f"社内メモZMEMO{i:03d}：次回値上げ予定"]
for n in (4,300): book(f"plist{n}.xlsx",[("商品リスト",[["株式会社みほん食品　商品リスト"],[],H]+[item(i) for i in range(1,n+1)])])
with open(D+"plist90.csv","w",newline="",encoding="utf-8") as f:
    w=csv.writer(f); w.writerow(H)
    for i in range(1,91):
        r=item(i); r[16]="国産の原料だけを使い、\n香りを残す, 低い温度で仕上げた品です。"; r[17]+="\n2行目,カンマ入り"; w.writerow(r)

# 仕入価格の行・列がある、項目｜内容 の記入表と「価格表」のシート（価格表には卸価格とコストコ向けだけが入り、仕入価格は入らないこと）
A=[["会社名","株式会社みほん食品"],["商品名","国産はちみつ 柚子ブレンド"],["カテゴリー","食品"],["賞味期限","製造日より18か月"],["希望小売価格","¥1,200"],["卸価格","¥700"],["仕入価格","¥400（ZCOST001）"],["コストコ向け価格","¥650"],["掛け率","58%"],["最小ロット","120個"]]
book("cost_form.xlsx",[("記入表",[["項目","内容"]]+A)])
book("cost_sheet.xlsx",[("商品情報",[["項目","内容"]]+[r for r in A if "価格" not in r[0] and r[0]!="掛け率"]),("価格表",[["種類","卸価格","仕入価格","最低ロット"],["瓶 200g","¥700","¥400（ZCOST001）","120個"],["瓶 500g","¥1,500","¥900（ZCOST002）","60個"]])])
book("cost_form3.xlsx",[("記入表",[["項目","内容","備考"]]+[r+["記入の例"] for r in A]+[[f"確かめる事{i}",f"答えの中身{i}をここに書いています","記入の例"] for i in range(1,60)])])

# 合わない表が大きい資料：商品の一覧（値段の列がある）・「分析中」ばかりの栄養成分・◯×の輸出の確認・英語の見出しが付いたアレルゲン。合う表は小さい（規格・価格）
S=[("会社と商品",[["項目","内容"],["会社名","株式会社みほん食品"],["商品名","国産はちみつ"],["カテゴリ","食品"],["原産国","日本"]]),
 ("商品の一覧",[["商品名","カテゴリ","内容量","卸価格","最低ロット","賞味期限","認証"]]+[[f"{k}はちみつ","食品","200g",f"¥{800+i*10}","240個","製造日より18か月","HACCP"] for i,k in enumerate(["柚子","生姜","りんご","桃","梨"])]),
 ("栄養成分",[["項目","Item","柚子","生姜","りんご","単位","備考"]]+[[a,b,"分析中","分析中","分析中","g",""] for a,b in (("エネルギー","Energy"),("たんぱく質","Protein"),("脂質","Total Fat"),("飽和脂肪酸","Saturated Fat"),("炭水化物","Carbohydrate"),("糖類","Total Sugars"),("ナトリウム","Sodium"),("カルシウム","Calcium"),("鉄","Iron"))]),
 ("アレルゲン",[["項目","Item","日本語","English"],["特定原材料等28品目（日本）","28 Allergens (Japan)","不使用","None"],["同一設備でのコンタミ","Cross-contact","要確認","To be confirmed"]]),
 ("規格",[["項目","柚子","生姜"],["原材料","はちみつ・柚子果汁","はちみつ・生姜"],["添加物","無添加","無添加"],["色","明るい黄色","こい黄色"],["味の特徴","さわやかな香り","ぴりっとする"]]),
 ("輸出の確認",[["証明・認証","状況","備考"],["施設の登録","◯","輸出の必須条件"],["英文のラベル","◯",""],["残留農薬の分析","△","国ごとに確かめる"],["原産地証明書","×","これから取る"],["アレルゲン表示","◯",""],["賞味期限の書き方","◯","国ごとに確かめる"]])]
V=[("価格",[["味","内容量","卸価格（税抜）","最低ロット"],["柚子","200g","800円","240個"],["柚子","1kg","3,200円","50個"],["生姜","200g","850円","240個"]])]
Q="価格：上の金額は合計です。大箱は24個分で19,200円＝1個あたり800円です。"
book("tabs.xlsx",S+V+[("メモ",[[Q]])]); book("tabs_spec.xlsx",S); book("tabs_price.xlsx",V); open(D+"tabs_memo.txt","w",encoding="utf-8").write("打ち合わせのメモ\n"+Q+"\n柚子には、香り付けに小麦から作った粉を少し使っています。\n")
