# imp1225：商品登録の「資料の読み取り」の直し（未公開）

トライアル版・刷新版に共通の、足すだけの層です。`imp25.js` 1つだけで、CSS はありません。今あるファイルは書き換えません。

## 直すこと
1. 長い Excel・文が途中で切れる → 切れたファイルだけ全部を読み直し、AI にも全文を渡す（合計 90,000字まで。それを超えた時は知らせる）
2. PDF が1つしか読まれない → PDF（1回8件まで）・画像（6枚まで）を1つずつ AI に書き起こさせ、ほかの資料と一緒に読む
3. 機械が誤って拾った値が残る → 機械で拾った値を AI に資料全体と照らさせ、間違いの値を外す。根拠の弱い値は「確認待ち」へ回す

AI がつながっていない時は 1 だけが効き、ほかは今までどおりです。

## 包んでいる関数（元の動きは、外すとそのまま戻る）
`entriesCorpus` `tenantFromTextGrids` `llmAsk`（登録の読み取りの頼みだけ） `llmXtract` `xPend` `mergeTen` `buildTenant` `fillStart`
`entriesToTenant` `fileToTenant` `textToTenant` `fillIngestEntries` `fillAttach` `srcIngestEntries`（入口の目印だけ）
`v54upldFromSources` `v68pAbsorb` `v84cfTxPut` `v84cfJudge`

グローバルの名前は `IMP25` だけです。

## 触っていない物
登録の画面・文言・ボタン、商品リストの列、会社名の推測の決まり、強みの分け方、`findKV`・`findCompany`・`applyStructured`・`PCOL`。`T.sources[].txt` の形（「=== ファイル: … ===」「 | 」区切り）もそのままです。
画面に足したのは、読み取り中の「AI が読み取っています」の表示と、読めなかった所がある時の知らせだけです。

## 外し方
`IMP25.sw = false`（1つずつは `IMP25.opt.full`・`pdf`・`chk`・`book`・`diff` を `false`）。読み込みの行を消しても元に戻ります。

## 公開する時（ほかの未公開の作業が載った後に、その上へ）
1. 両方のリポジトリの公開中の先頭を取り直す（古い `index.html` や `rm/hojo.json` で上書きしない）
2. 候補を作る：`python3 imp1225/pub.py <リポジトリ> origin/main <新しい番号> <出力> [rd]`。読み込みの行は `login/lg29.js` のすぐ前。`index.html` で変わるのは6行だけ
3. 公開中の先頭の写しに候補を重ねて、試験を流す（下）
4. 送る：`python3 imp1225/release.py <リポジトリ> <出力> <コミット文> [--readme 1段落] --push`（公開中の先頭が動いていたら止まる。force はしない）。載せるのは `imp1225/imp25.js`・`index.html`・`version.json` だけ（刷新版は `README.md` に1段落）。この説明書・`pub.py`・`release.py`・`test/` は載せない

## 試験（`test/`・資料は全部作り物）
- `test/mk.py`：試験の資料を作る（`openpyxl`・`python-pptx`）
- `test/run.sh <アプリ> <結果のフォルダ>`：28場面＋逃げ道4つ＋「1件目と同じ」＋警告3つ
- `node test/flow.js <アプリ> <結果のファイル>`：4工程の①〜③。直す前と後の結果のファイルが同じになること
- `node test/csp.js <アプリ>`：読み込み・CSP の違反・エラーが無いこと
