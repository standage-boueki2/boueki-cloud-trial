const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'prog_food', acct: { code: 'BC-PROG-FOOD01', co: 'テスト食品', who: '大森' } });
  await L.enter(page);
  const has = await page.evaluate(() => typeof TEN !== 'undefined' && TEN && /抹茶/.test(TEN.item || ''));
  if (!has) await L.loadSample(page, 'food');
  await L.go(page, 'db', 3500);
  const r = await page.evaluate(() => {
    const out = {}; out.ready = Array.from(document.querySelectorAll('.v71ready')).map(e => e.outerHTML.slice(0, 1500));
    out.s3 = V103STEP03(); delete out.s3.items;
    out.runs = (TEN.v71ob && TEN.v71ob.runs || []).map(r => r.cty);
    out.chosen = (TEN.ctySel || {}).chosen; out.jny = RDX.jnyNow().S.map(s => s.no + ':' + s.n + '/' + s.m);
    out.txt = Array.from(document.querySelectorAll('#well *')).filter(e => e.children.length < 3 && /規制調査|準備点/.test(e.textContent || '') && (e.textContent || '').length < 300).map(e => e.tagName + '.' + e.className + ' :: ' + e.textContent.trim()).slice(0, 12);
    return out;
  });
  console.log(JSON.stringify(r, null, 1).slice(0, 5000));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
