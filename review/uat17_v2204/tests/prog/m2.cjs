const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'prog_pet', acct: { code: 'BC-PROG-PROG01', co: 'テストprog_pet', who: '大森' }, mobile: true });
  await L.enter(page);
  await L.go(page, 'ops:reg', 3000);
  const b = await page.$('#v100fReg'); if (b) { await b.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await b.screenshot({ path: __dirname + '/m_box.png' }); }
  const ow = await page.evaluate(() => { const b = document.getElementById('v100fReg'); return b ? [b.scrollWidth, b.clientWidth] : null; });
  console.log('box widths', JSON.stringify(ow));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
