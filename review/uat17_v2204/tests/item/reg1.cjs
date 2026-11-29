const L = require('../../tools/lib.cjs');
const keys = (process.argv[2] || 'food,cosme,parts,daily,car,liquor,apparel,medical').split(',');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-ITEM-R1', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  for (const k of keys) {
    try {
      await page.evaluate(() => { V104ITEM.log.length = 0; });
      await L.loadSample(page, k);
      await L.go(page, 'item', 2500);
      const r = await page.evaluate(() => ({ item: TEN.item, cat: TEN.cat, n: TEN.compRows && TEN.compRows.length, str: (TEN.strengths || []).length, log: V104ITEM.log.filter((x) => x.k === 'comp' || x.k === 'str').map((x) => JSON.stringify(x)).slice(0, 4), attrs: Object.keys(TEN.v68attrs || {}).filter((x) => /cuAge|cuSet|ptNet|setInc/.test(x)), rows: (TEN.compRows || []).slice(0, 12).map((x) => (Array.isArray(x) ? x.slice(0, 2).join('=') : x)).join(' | ') }));
      console.log(k, JSON.stringify(r).slice(0, 900));
    } catch (e) { console.log(k, 'ERR', String(e).slice(0, 200)); }
  }
  console.log('errors', JSON.stringify(log.errors).slice(0, 600), 'v104err', JSON.stringify(await page.evaluate(() => V104ITEM.errs)).slice(0, 400));
  await browser.close();
})().catch((e) => { console.error(String((e && e.stack) || e).slice(0, 900)); process.exit(1); });
