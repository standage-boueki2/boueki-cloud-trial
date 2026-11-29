const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-ZZ-NEWS', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  const r = await page.evaluate(async () => ({ n0: S30_NEWS[0].slice(0, 3), cnt: S30_NEWS[0][3].length, next: await V104VER.readNext(), ver: [BC20_VER, BC20_BUILD], errs: [V104VER.err, V104ZZ.err, V104ITEM && V104ITEM.err, V104PROG && V104PROG.err, V104BUY && V104BUY.err, V104DEAL && V104DEAL.err, V104FWD && V104FWD.err, V104ADM && V104ADM.err] }));
  console.log(JSON.stringify(r));
  await page.evaluate(() => { try { ux17Help(); } catch (e) {} });
  await page.waitForTimeout(1200);
  const t = await page.evaluate(() => { const p = document.getElementById('pn'); return p ? p.innerText : ''; });
  const i = t.indexOf('v22.04'); console.log('help:', i >= 0 ? t.slice(Math.max(0, i - 40), i + 200).replace(/\n+/g, ' | ') : t.slice(0, 300));
  console.log('errors', JSON.stringify(log.errors));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
