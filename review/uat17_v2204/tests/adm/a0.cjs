const L = require('../../tools/lib.cjs');
(async () => {
  const now = Date.now();
  const { browser, page, log, mock } = await L.open({ acct: { code: 'TRIAL-2026', co: '体験用', who: '大森', ses: { t: 'admin', apw: 'x', at: now } }, mock: { trace: false } });
  await page.goto(L.BASE || 'http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(12000);
  console.log(await page.evaluate(() => [typeof SES !== 'undefined' && JSON.stringify(SES), document.body.classList.contains('locked'), location.hash]));
  console.log((await L.text(page)).slice(0, 2500));
  console.log('unknown ops', JSON.stringify(mock.st.unknown));
  console.log('ops', JSON.stringify(mock.st.ops.slice(0, 40)));
  console.log(JSON.stringify(log.errors.slice(0, 5)));
  await L.shot(page, __dirname + '/a0.png');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
