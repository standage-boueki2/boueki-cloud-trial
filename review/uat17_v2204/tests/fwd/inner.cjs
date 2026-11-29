const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page } = await openFwd();
  await L.go(page, process.argv[2] || 'finbox', 2500);
  // 開閉をすべて開く
  await page.evaluate(() => { document.querySelectorAll('#well details').forEach((d) => { d.open = true; }); });
  await page.waitForTimeout(500);
  const t = await page.evaluate(() => document.querySelector('#well').innerText);
  require('fs').writeFileSync(__dirname + '/x_' + (process.argv[2] || 'finbox') + '.txt', t);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
