#!/bin/bash
# 32場面＋商品リストと仕入価格の11場面＋記入表の6つ＋逃げ道・「1件目と同じ」・警告の試験を流す（同時に動かす数は P=数。何も付けなければ2つ）
# 使い方：run.sh <アプリのフォルダ（index.html のある所。imp1225/imp25.js を差し込んだ物）> <結果のフォルダ>
A=$(cd "$1" && pwd) || exit 2; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$2"; O=$(cd "$2" && pwd); rm -f "$O"/*.txt
[ -f "$H/data/tabs_memo.txt" ] || python3 "$H/mk.py" > "$O/mk.log" || exit 2
printf '%s\n' "many l120,mix" "many pdf2,pdf1" "many sfail,cont" "many noai,noai1" "many form,form2" "many list,csv" "many l20,l45" "many memo,xfail,xfailm" "many tabs1,tabs,tabsai" "add addx,addxoff,addxfail,addxno" "add addm,addmoff" "add addp,addpdf,addother" "add src,srcoff,srcnoai" "same" "slow a,b" "slow c,d" "plist long,longm,csv" "plist mix,cost,name,none" "plist form,form3,sheet,formai" "words" "parts" "two" "pick" "fuzz" "form" "injt mix" "injt badtxt" "injt badpdf" | H="$H" A="$A" O="$O" xargs -P${P:-2} -I{} bash -c 'set -- {}; n=$(echo "$2" | tr "," "_"); timeout 200 node "$H/$1.js" "$A" $2 > "$O/$1_$n.txt" 2>&1; echo "exit $?" >> "$O/$1_$n.txt"'
echo "○ $(cat "$O"/{many,add}_*.txt | grep -c '^○') / 32　商品リストと仕入価格 $(cat "$O"/plist_*.txt | grep -c '^○') / 11　単体 $(cat "$O"/{words,parts,two,pick}_.txt | grep -c '^○') / 145　記入表 $(grep -c '^○' "$O/form_.txt") / 6　× $(cat "$O"/*.txt | grep -c '^×')　逃げ道 $(cat "$O"/slow_*.txt | grep -c '^○') / 4　同じ $(grep -h '^NG' "$O"/same_.txt)"
echo "警告（mix は出ない・bad は出る）：$(for k in mix badtxt badpdf; do echo -n "$k $(grep -c 'AIへの指示に見える文' "$O/injt_$k.txt")　"; done)"
echo "終わり方が 0 でない物：$(grep -L '^exit 0' "$O"/*.txt | xargs -r -n1 basename | tr '\n' ' ')"; echo "画面のエラー：$(cat "$O"/{many,add,plist,words,parts,two,pick,fuzz,form}_*.txt | grep '^NG' | grep -vc 'エラー記録 \[\]')"
echo "たくさん作った資料：$(grep -h '^○\|^×' "$O/fuzz_.txt" | cut -c1-90 | tr '\n' '／')"
