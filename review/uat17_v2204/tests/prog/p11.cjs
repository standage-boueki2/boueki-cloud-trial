const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  await L.go(page, 'db', 3000);
  const has = await page.evaluate(() => (TEN.v71ob && TEN.v71ob.runs || []).length);
  if (!has) { await page.click('#v71obGo'); await page.waitForTimeout(12000); }
  const r = await page.evaluate(() => {
    const out = {}; out.ready = Array.from(document.querySelectorAll('.v71ready')).map(e => e.outerHTML.slice(0, 2500));
    const s = V103STEP03(); out.s3 = { total: s.total, done: s.done, per: s.per };
    out.runs = (TEN.v71ob && TEN.v71ob.runs || []).map(r => r.cty + ':' + (r.leads || []).length);
    out.err = V103STEP.errs.slice(-3);
    return out;
  });
  console.log(JSON.stringify(r, null, 1).slice(0, 5000));
  console.log(JSON.stringify(log.errors.slice(0, 3)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
