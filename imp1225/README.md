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

## 公開する時
公開中の先頭を取り直してから、`pub.py` で候補を作ります（読み込みの行は `login/lg29.js` のすぐ前。`index.html` で変わるのは6行だけ）。版の番号はここでは決めていません。
