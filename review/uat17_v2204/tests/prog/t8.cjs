const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-PROG-FD8', co: 'テスト', who: '大森' } });
  await L.enter(page);
  await L.loadSample(page, 'food');
  await L.go(page, "deck", 3000); await page.evaluate(() => { TEN.deck3 = TEN.deck3 || {}; TEN.deck3.last = { n: 6, pass: true, at: Date.now(), lang: "en" }; TEN.deckGen = [{ lang: "en", at: Date.now() }]; RDX.jnyPaint(true); }); await page.waitForTimeout(1500);
  console.log(JSON.stringify(await page.evaluate(() => { const b = document.querySelector('#rdjny [data-jnys="3"]'); const s4 = RDX.jnyNow().S[3]; return { ds: v100deckState(TEN).state, tip: b ? b.title : '', pc: b ? b.querySelector('.k-jny-pc').textContent : '', s4: s4.n + '/' + s4.m + ' made=' + s4.v104made, note620: !!document.querySelector('[data-v103doc-note="620"]'), gate: V104PROG.gate() }; }), null, 1));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
