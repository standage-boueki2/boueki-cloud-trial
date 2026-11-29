const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'prog_honey', acct: { code: 'BC-PROG-HONY01', co: 'テスト蜂蜜', who: '大森' } });
  await L.enter(page);
  await L.go(page, 'cty', 3000);
  console.log((await L.controls(page)).filter(x => /確定|選択|選び/.test(x)).join('\n'));
  const btn = page.locator('button', { hasText: /か国で確定する/ }).first();
  console.log('count', await btn.count());
  if (await btn.count()) { await btn.scrollIntoViewIfNeeded(); await btn.click(); await page.waitForTimeout(1200); await page.locator("#v92r7b-ask button", { hasText: /^確定する$/ }).click(); await page.waitForTimeout(2500); }
  console.log(JSON.stringify(await L.overlays(page)).slice(0, 400));
  console.log(JSON.stringify(await page.evaluate(() => ({ ch: (TEN.ctySel || {}).chosen, jny: RDX.jnyNow().S.map(s => s.no + ':' + s.n + '/' + s.m) }))));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
