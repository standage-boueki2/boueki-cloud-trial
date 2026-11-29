const { openAdm } = require('./fx.cjs');
(async () => {
  const X = await openAdm({});
  const r = await X.page.evaluate(() => { const h = v90admLogHtml(); const d = document.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('p')].map((p) => p.textContent).slice(0, 3); });
  console.log(JSON.stringify(r, null, 1));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
