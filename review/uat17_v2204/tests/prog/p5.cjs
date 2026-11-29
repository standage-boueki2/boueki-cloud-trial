const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
const keys = (process.argv[3] || 'cty,ops:reg,dash:home,item,db,deck,ops:doc').split(',');
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  for (const k of keys) {
    await L.go(page, k, 2500);
    const r = await page.evaluate(() => {
      const S = window.V103STEP03();
      const d = (typeof D !== 'undefined' && D) || {};
      let fa = {}; try { fa = v85docFlagsAuto(d, v85docHsDigits(d.hs || TEN.hs)); } catch (e) { fa = { e: String(e) }; }
      const sr = {}; (S.chosen || []).forEach(c => { try { sr[c] = V100FLOW.sepReq(c).map(x => x.k + ':' + x.lv); } catch (e) { sr[c] = String(e); } });
      return { tot: S.total, done: S.done, per: S.per, dSame: d === TEN, dcat: d.cat, dhs: d.hs, dcomp: (d.compRows || []).length, fa: Object.keys(fa), sr };
    });
    console.log(k, JSON.stringify(r));
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
