const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'deal_a', acct: { code: 'BC-DEAL-A001', co: '株式会社テスト味噌', who: '大森' } });
  await L.enter(page);
  const has = await page.evaluate(() => !!(typeof TEN !== 'undefined' && TEN && TEN.item));
  if (!has) { await L.registerByUpload(page, '商品情報_食品_food_honey.xlsx'); }
  const st = await page.evaluate(() => {
    const t = TEN; return { src: t.src, item: t.item, sku: t.sku, moq: t.moq, priceCols: t.priceCols, priceRows: t.priceRows, targets: t.targets, dim: t.dimRows, term: t.term, pol: t.pol, pay: t.pay,
      ship: D.ship ? { no: D.ship.no, buyer: D.ship.buyer, qty: D.ship.qty, up: D.ship.unitPrice, tot: D.ship.total, term: D.ship.term, px: D.ship.v54price } : null, keys: Object.keys(t).join(',') };
  });
  console.log(JSON.stringify(st, null, 1).slice(0, 3000));
  console.log((await L.text(page, '.stage')).slice(0, 600));
  console.log(JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
