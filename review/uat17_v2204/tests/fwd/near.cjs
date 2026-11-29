const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page } = await openFwd();
  await L.go(page, 'finbox', 3500); await page.waitForTimeout(1200);
  const h = await page.evaluate(() => { const d = document.querySelector('.v104fhow'); if (!d) return 'none'; const p = d.parentNode; return [...p.children].slice(0, 12).map((c) => c.tagName + '.' + c.className + (c.hidden ? '[hidden]' : '') + ' :: ' + (c.outerHTML.slice(0, 260))).join('\n'); });
  console.log(h);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
