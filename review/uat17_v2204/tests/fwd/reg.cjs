const { openFwd, L } = require('./fx.cjs');
(async () => {
  const mobile = process.argv[2] === 'mobile';
  const { browser, page, log, csp } = await openFwd({ mobile });
  const keys = await page.evaluate(() => RDX.NAV_F.flatMap((g) => g.items.map((i) => i[0])));
  const bad = [];
  for (const k of keys) {
    const e0 = log.errors.length;
    await L.go(page, k, 1800);
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: innerWidth, len: (document.querySelector('.stage') || document.body).innerText.length }));
    const errs = log.errors.slice(e0);
    if (errs.length || m.sw > m.vw + 2 || m.len < 40) bad.push(`${k} sw=${m.sw}/${m.vw} len=${m.len} ${errs.join('|').slice(0, 300)}`);
  }
  // 明細の窓と回答の窓
  await L.go(page, 'finbox', 2000);
  for (const id of ['RQ-ATK4O3', 'RQ-BL1027', 'RQ-MYPK01', 'RQ-GD58PN']) {
    const e0 = log.errors.length;
    await page.evaluate((id) => { const b = document.querySelector(`button.v99frid[data-v99rid="${id}"]`); if (b) b.click(); }, id); await page.waitForTimeout(1500);
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    await page.evaluate((id) => { const b = document.querySelector(`[data-v90fansopen="${id}"]`); if (b) b.click(); }, id); await page.waitForTimeout(1300);
    await page.evaluate(() => { const x = document.querySelector('#v33sheet [data-v33x]'); if (x) x.click(); }); await page.waitForTimeout(400);
    if (log.errors.length > e0) bad.push(id + ' ' + log.errors.slice(e0).join('|').slice(0, 300));
  }
  if (mobile) { await L.go(page, 'finbox', 2000); await L.shots(page, __dirname + '/m_inbox', 2); }
  console.log(mobile ? 'mobile' : 'desktop', keys.length, 'screens', bad.length ? 'NG\n' + bad.join('\n') : 'OK');
  console.log('V errs', JSON.stringify(await page.evaluate(() => V104FWD.errs)));
  console.log('errors', log.errors.length, 'csp', csp.length, JSON.stringify(csp.slice(0, 2)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
