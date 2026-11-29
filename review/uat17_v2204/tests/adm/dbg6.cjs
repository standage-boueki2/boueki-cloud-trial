const { openAdm } = require('./fx.cjs');
(async () => {
  const X = await openAdm({});
  const { page } = X;
  const r = await page.evaluate(() => ['#v104admNear', '#admspark', '#admspark svg[data-v104spark]', '#costcard'].map((s) => { const e = document.querySelector(s); if (!e) return s + ' none'; const r = e.getBoundingClientRect(); let p = e, hid = ''; while (p && p !== document.body) { const c = getComputedStyle(p); if (c.display === 'none') { hid = (p.id || p.className || p.tagName); break; } p = p.parentElement; } return s + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' hidden-by:' + hid; }));
  console.log(r.join('\n'));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
