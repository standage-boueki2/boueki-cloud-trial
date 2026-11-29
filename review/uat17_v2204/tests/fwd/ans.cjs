const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page } = await openFwd();
  await L.go(page, 'finbox', 2500);
  const id = process.argv[2] || 'RQ-ATK4O3';
  await page.click(`[data-v90fansopen="${id}"]`);
  await page.waitForTimeout(1500);
  const h = await page.evaluate(() => { const s = document.getElementById('v33sheet'); return s ? s.outerHTML : 'none'; });
  console.log(h.replace(/></g, '>\n<').slice(0, 7000));
  await L.shot(page, __dirname + '/ans.png');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
