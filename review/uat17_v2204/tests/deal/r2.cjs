const L = require('../../tools/lib.cjs');
const shipOf = (page) => page.evaluate(() => { const S = D.ship; return S ? { no: S.no, buyer: S.buyer, qty: S.qty, up: S.unitPrice, tot: S.total, term: S.term, pay: S.pay, ex: S.docRows && S.docRows.ex, pi: S.docRows && S.docRows.pi, px: S.v54price, b103: S.v103buyer, bo: S.v103buyerOther } : null; });
(async () => {
  const { browser, page, log } = await L.open({ profile: 'deal_a', acct: { code: 'BC-DEAL-A001', co: '株式会社テスト味噌', who: '大森' } });
  await L.enter(page);
  await page.evaluate(() => {
    TEN.priceCols = ["数量帯", "単価"]; TEN.priceRows = [["600個以上", "US$4.80"], ["1,000個以上", "US$4.30"]]; TEN.moq = "600個"; TEN.pay = "T/T 前払い";
    if (!(TEN.myBuyers || []).length) window.v101addDealBuyer(TEN, { name: "Four Seas Mercantile Ltd.", cty: "香港", biz: "輸入商社" });
    saveTen(); syncTenant();
  });
  console.log('before', JSON.stringify(await shipOf(page)));
  const pid = await page.evaluate(() => (V101DEAL.partners(TEN)[0] || {}).id);
  await page.evaluate((pid) => window.v101dealQuote(pid), pid);
  await page.waitForTimeout(1200);
  await page.fill('#v101dqQty', '1000');
  await page.dispatchEvent('#v101dqQty', 'input'); await page.dispatchEvent('#v101dqQty', 'change');
  await page.waitForTimeout(400);
  console.log('price field', await page.inputValue('#v101dqPrice'), 'valid', await page.inputValue('#v101dqValid'));
  await page.click('[data-v101-deal-qsave]');
  await page.waitForTimeout(1500);
  console.log('q', JSON.stringify(await page.evaluate(() => TEN.v101q)));
  console.log('after', JSON.stringify(await shipOf(page)));
  await L.go(page, 'ops:doc', 3500);
  console.log((await L.text(page, '.stage')).slice(0, 2500));
  await L.shot(page, __dirname + '/r2.png', true);
  console.log(JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
