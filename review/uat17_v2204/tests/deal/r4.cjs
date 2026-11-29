const L = require('../../tools/lib.cjs');
// 下書きの無い PI：1つの商品の帯の表（名前に商品名・建値）・品番ごとに違う行の表
const T = [
  { k: '1商品・名前つき', rows: [["おやつ 300袋以上 FOB", "US$4.50"], ["おやつ 500袋以上 FOB", "US$4.00"]], moq: '300袋', want: 'US$1,350' },
  { k: '1商品・名前つき(MOQ500)', rows: [["おやつ 300袋以上 FOB", "US$4.50"], ["おやつ 500袋以上 FOB", "US$4.00"]], moq: '500袋', want: 'US$2,000' },
  { k: '別の商品の行', rows: [["30g 100個以上", "US$5.80"], ["100g 100個以上", "US$9.80"]], moq: '100個', want: '—' },
  { k: '数量だけ', rows: [["600個以上", "US$4.80"], ["1,000個以上", "US$4.30"]], moq: '600個', want: 'US$2,880' },
];
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-DEAL-C001', co: '株式会社テスト', who: '大森' } });
  await L.enter(page);
  await L.registerByUpload(page, '商品情報_食品_food_honey.xlsx');
  for (const C of T) {
    const r = await page.evaluate((C) => {
      TEN.priceCols = ["数量帯", "単価"]; TEN.priceRows = C.rows; TEN.moq = C.moq; TEN.v101q = {}; TEN.shipEdit = undefined;
      saveTen(); syncTenant();
      const fx = V102DATA.fixShipNow();
      const S = D.ship; return { up: S.unitPrice, tot: S.total, qty: S.qty, px: S.v102px, one: V104DEAL.oneProduct(TEN), fx };
    }, C);
    console.log((r.tot === C.want ? 'OK ' : 'NG ') + C.k + ' want ' + C.want + ' got ' + JSON.stringify(r));
  }
  await L.go(page, 'ops:doc', 3000);
  console.log((await L.text(page, '#dO')).slice(0, 400));
  console.log('errs', JSON.stringify(await page.evaluate(() => V104DEAL.errs)), JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
