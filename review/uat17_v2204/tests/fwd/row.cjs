const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page, log } = await openFwd();
  await L.go(page, 'finbox', 2500);
  const h = await page.evaluate((ids) => ids.map((id) => { const a = [...document.querySelectorAll('#well tr')].find((tr) => tr.textContent.includes(id) && tr.querySelector('td')); return a ? a.outerHTML : 'none'; }), (process.argv[2] || 'RQ-BL1027').split(','));
  h.forEach((x) => console.log(x.replace(/></g, '>\n<').slice(0, 9000), '\n-----------'));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
