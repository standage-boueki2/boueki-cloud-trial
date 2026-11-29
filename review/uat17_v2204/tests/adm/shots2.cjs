const { openAdm } = require('./fx.cjs');
(async () => {
  const X = await openAdm({});
  const { page } = X;
  const tab = async (t) => { await page.evaluate((t) => { const b = [...document.querySelectorAll('button, a, [role=tab]')].find((x) => x.offsetParent && x.textContent.trim() === t); if (b) b.click(); }, t); await page.waitForTimeout(1200); };
  const snap = async (sel, name, off) => {
    const box = await page.evaluate(({ s, off }) => { const e = document.querySelector(s); if (!e) return null; const d = e.querySelector('details'); if (d) d.open = true; const b = e.querySelector('[data-v104adm="neardemo"]'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); const y = e.getBoundingClientRect().top + window.scrollY - (off || 120); window.scrollTo(0, y); const r = e.getBoundingClientRect(); return { x: Math.max(0, r.x - 4), y: Math.max(0, r.y - 4), width: Math.min(1430, r.width + 8), height: Math.min(880, r.height + 8) }; }, { s: sel, off });
    if (!box || !box.width) { console.log('missing', sel, JSON.stringify(box)); return; }
    await page.waitForTimeout(500);
    await page.screenshot({ path: __dirname + '/' + name + '.png', clip: box });
  };
  await tab('AI');
  await snap('#v104admNear', 's_near2', 150);
  await tab('利用とコスト');
  await snap('#admspark', 's_spark2', 150);
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
