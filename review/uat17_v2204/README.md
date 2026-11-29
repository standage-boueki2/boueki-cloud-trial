# 刷新版 22.04：第17回 UAT（2026-11-29・22.03.2／22.03.3）の直し

対象：貿易クラウドAI商社マン デザイン刷新版（standage-boueki2/boueki-cloud-redesign・https://standage-boueki2.github.io/boueki-cloud-redesign/ ）。
第17回 UAT 詳細レポートの指摘（回帰 65件・新規 10件〔No.673〜680・682・683〕・ペルソナ評価・管理者側の CSV の所見）をすべて見て、未解消・改善（残りあり）・新規の指摘を 22.04 で直しました。指摘ごとの原因・直し・確かめた結果は `uat17_report.html`（対応表）にあります。

## なぜここにあるか
このセッションからは刷新版のリポジトリ（boueki-cloud-redesign）に書き込めなかった（書き込みの権限の追加が自動の判定で止まった）ため、作業の結果をこのブランチに置いています。**刷新版の URL にはまだ出ていません。**

## 刷新版への入れ方
`boueki-cloud-redesign.patch` は、刷新版の main（22.03.3・668a8a7）の上の1コミットです。
```bash
git clone https://github.com/standage-boueki2/boueki-cloud-redesign.git && cd boueki-cloud-redesign
git am ../boueki-cloud-trial/review/uat17_v2204/boueki-cloud-redesign.patch   # v104/ の22ファイル・index.html・version.json・README.md
git push origin main   # GitHub Pages に出る
```
- index.html の変更は、末尾の v104/ の読み込み22行・`BC20_VER`（22.03.3→22.04）・`BC20_BUILD`・CSP のハッシュ1つだけです。前の層（rd/・v95〜v103/・xs/）は書き換えていません。
- 同期サーバー（GAS）は変えていません。本番（トライアル URL・21.93）も変えていません。
- 組み立て直すとき：`tools/mk.py <刷新版のフォルダ> 22.04 "<主な変更>"`（HEAD の index.html に v104/ の読み込みを足し、版・build・CSP のハッシュ・version.json を作る）。

## 22.04 の層（v104/）
読む順：ver → item → prog → buy → deal → fwd → adm → zz（それぞれ logic → css → rd js）。どの層も前の関数を包むだけで、各層の `opt`（切り替え）で前の動きに戻せます。最後のエラーは `window.V104<担当>.err`。
| 層 | 指摘 |
|---|---|
| ver | No.673・680・666（新しい版の知らせ・版の表示） |
| item | No.674・618・612・613・614・619・653・617・543・635・657（商品情報・AI ヒアリング） |
| prog | No.615・631・620・636・675・649・655（STEP の数） |
| buy | No.650・622・676・657・611・632・652・656・621・F のバイヤー（バイヤー・外国語資料） |
| deal | No.609・678・679・624・633・630（見積→PI・書類・該非判定） |
| fwd | No.677・665・626・660・663・628・658・662・664・625・639・659・627・661（物流会社） |
| adm | No.682・646・683・643・669・645・647・667・668・598・利用状況 CSV（管理コンソール） |
| zz | 統合で見つけた直し（「猫用」だけでペットフードにしない）・「新機能と改善」の 22.04 の行 |

## 確かめたこと
- 刷新版をローカルで配り、Playwright（Chromium）で操作。同期サーバーは代役（`tools/` の mock）、AI は内蔵エンジン。
- 担当ごとの確かめ（`tests/<担当>/`）28本を、全部の層を入れた状態でもう一度通した：PI の正解値 16パターン一致、エラー 0、CSP の違反 0。
- 全画面の回帰：荷主（見本9種×31画面＝279画面）・物流会社（8画面）・スマホ幅（荷主31画面・物流会社8画面）・管理コンソールの全タブで、ページのエラー 0・CSP の違反 0・横のはみ出し 0（build 21a842ec784b）。
- **本物の AI・本物の同期サーバーでは確かめていません**（この環境から届かない）。AI の答えが原因の指摘は、UAT と同じ形の答えを差し込んで確かめました。次回の UAT で本物の AI での再確認をお願いします。

## テストの道具
- `tools/mk.py`（組み立て）・`tools/srv.py`（キャッシュしない手元のサーバー）。Playwright の共通の道具（lib.cjs・mock.cjs・regress.cjs）は claude/wizardly-maxwell-o1aesc の review/bc20_persona_20261114/tools/ と同じです。
- `tests/<担当>/*.cjs` は `require('../../tools/lib.cjs')` の形で、`BASE=http://127.0.0.1:<port>/ node <script>` で動きます（先にこのフォルダで `mkdir vendor && cd vendor && npm init -y && npm i chart.js@4.4.1`、刷新版を `python3 tools/srv.py <刷新版のフォルダ> <port>` で配る）。`files/` は UAT に似せた商品資料（A 味噌・C 軸受・F ブレーキ・G パズル・H 犬用おやつ ほか）。
