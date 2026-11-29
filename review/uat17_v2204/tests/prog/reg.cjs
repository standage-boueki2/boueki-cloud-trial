const L = require('../../tools/lib.cjs');
const mode = process.argv[2] || 'food';
(async () => {
  const mobile = mode === 'mobile';
  const opt = mode === 'pet' || mobile ? { profile: 'prog_pet', acct: { code: 'BC-PROG-PROG01', co: 'テストprog_pet', who: '大森' }, mobile } : { acct: { code: 'BC-PROG-' + mode.toUpperCase() + '9', co: 'テスト' + mode, who: '大森' } };
  const { browser, page, log } = await L.open(opt);
  const csp = []; page.on('console', m => { if (/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text().slice(0, 160)); });
  await L.enter(page);
  if (mode !== 'pet' && !mobile) await L.loadSample(page, mode);
  const keys = ['dash:home', 'item', 'cty', 'ops:reg', 'db', 'deck', 'ops:doc', 'today', 'dash:prod'];
  for (const k of keys) {
    await L.go(page, k, 2200);
    const r = await page.evaluate(() => { const R = RDX.jnyNow(); const b = RDX._jny; const s3 = V103STEP03(); return { j: R.S.map(s => s.n + '/' + s.m).join(' '), b: b ? b.S.map(s => s.n + '/' + s.m).join(' ') : '', s3: s3.done + '/' + s3.total, e: V104PROG.errs.length }; });
    const ow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    console.log(k.padEnd(10), JSON.stringify(r), ow ? 'HSCROLL' : '');
    if (mobile && (k === 'ops:reg' || k === 'cty')) { await L.shots(page, __dirname + '/m_' + k.replace(':', '_'), 2); }
  }
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length, JSON.stringify(await page.evaluate(() => V104PROG.errs)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
