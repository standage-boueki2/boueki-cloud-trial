const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  const r = await page.evaluate(() => {
    const docs = V85DOC_D.docs || {}; const ks = Object.keys(docs).filter(k => /USDA|APHIS/.test(String(docs[k][0])));
    const rules = V85DOC_D.rules.filter(R => (R.k || []).some(k => ks.includes(k)));
    const d = D, t = TEN; const hs0 = v85docHsDigits(d.hs || t.hs);
    const fa = v85docFlagsAuto(d, hs0) || {}; const flags = {}; Object.keys(fa).forEach(k => flags[k] = true);
    const F = { hs: hs0, hsProv: null, item: d.item || '', itemEn: d.itemEn || '', dest: 'US', mode: 'sea', inc: '', lc: false, pref: '', flags, epa: false };
    return { ks, rules: rules.map(R => ({ k: R.k, lv: R.lv, w: R.w, hit: v85docRuleHit(R, F) })), fa };
  });
  console.log(JSON.stringify(r, null, 1).slice(0, 3000));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
