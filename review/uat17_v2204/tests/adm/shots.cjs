const { openAdm } = require('./fx.cjs');
(async () => {
  const X = await openAdm({});
  const { page } = X;
  const snap = async (sel, name, pre) => {
    const box = await page.evaluate(({ s, pre }) => { const e = document.querySelector(s); if (!e) return null; if (pre === 'open') { const d = e.querySelector('details'); if (d) d.open = true; } e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -10); const r = e.getBoundingClientRect(); return { x: Math.max(0, r.x - 4), y: Math.max(0, r.y - 4), width: Math.min(1430, r.width + 8), height: Math.min(880, r.height + 8) }; }, { s: sel, pre });
    if (!box) { console.log('missing', sel); return; }
    await page.waitForTimeout(500);
    await page.screenshot({ path: __dirname + '/' + name + '.png', clip: box });
  };
  await snap('#admspark', 's_spark');
  await snap('#v65a-admcard', 's_banner', 'open');
  await snap('#admmem', 's_mem');
  await snap('#v104admNear', 's_near');
  console.log('NEARKPI:', await page.evaluate(() => { const e = document.getElementById('v104admNearKpi'); return e ? e.textContent : null; }));
  console.log('LV:', await page.evaluate(() => [...document.querySelectorAll('.v104adm-lv')].map(e => e.closest('tr') && e.closest('tr').textContent.replace(/\s+/g, ' ').slice(0, 160))));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
