const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T9', co: 'テスト商事株式会社', who: '大森' } });
  const csp = []; page.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) csp.push(m.text().slice(0, 200)); });
  await L.enter(page);
  for (const smp of ['cosme', 'daily']) {
    await L.loadSample(page, smp);
    for (const k of ['db', 'deck', 'ops:reg', 'ops:doc', 'dash:home', 'deal']) {
      await L.go(page, k, 2200);
      const t = await page.evaluate(() => document.querySelector('.stage') ? document.querySelector('.stage').innerText.length : 0);
      console.log(smp, k, 'len', t);
    }
  }
  const e = log.errors.filter(x => !/rd_v104fwd|Missing \} in template/.test(x));
  console.log('csp', csp.length, 'errors', JSON.stringify(e.slice(0, 5)), 'v104buy', JSON.stringify(await page.evaluate(() => [V104BUY.errs, V104BUY.n])));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
