const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  await L.go(page, 'db', 3500);
  const r = await page.evaluate(() => {
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
    return Array.from(document.querySelectorAll('#well *')).filter(e => vis(e) && e.children.length < 6 && /準備|規制調査/.test(e.textContent || '') && (e.textContent || '').length < 400).map(e => e.tagName + '.' + (e.className||'').toString().slice(0,40) + ' :: ' + e.textContent.replace(/\s+/g,' ').trim()).slice(0, 20);
  });
  console.log(r.join('\n'));
  const el = await page.$('.v71ready'); if (el) { await el.scrollIntoViewIfNeeded(); await L.shot(page, __dirname + '/p12.png'); }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
