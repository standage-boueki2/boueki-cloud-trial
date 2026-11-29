const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-DEAL-F001', co: '株式会社テスト', who: '大森' } });
  const csp = []; page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text().slice(0, 160)); });
  await L.enter(page);
  for (const smp of ['food', 'parts']) {
    await L.loadSample(page, smp);
    for (const k of ['ops:doc', 'ops:reg', 'deal', 'dash:home']) await L.go(page, k, 1800);
    console.log(smp, JSON.stringify(await page.evaluate(() => { const S = D.ship || {}; return { src: TEN && TEN.src, no: S.no, buyer: S.buyer, qty: S.qty, up: S.unitPrice, v104q: !!S.v104q, pi: (document.querySelector('[data-v104-deal-pi]') || {}).innerText || '' }; })));
  }
  console.log('errs', JSON.stringify(await page.evaluate(() => V104DEAL.errs)), JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
