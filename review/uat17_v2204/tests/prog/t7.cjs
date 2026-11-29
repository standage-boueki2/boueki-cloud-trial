const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'prog_pet', acct: { code: 'BC-PROG-PROG01', co: 'テストprog_pet', who: '大森' } });
  await L.enter(page, { wait: 5000 });
  // 分母の変わり：HS を変えて保存（UI の代わりに直接）
  const before = await page.evaluate(() => V103STEP03().total);
  await page.evaluate(() => { TEN.v104hs0 = TEN.hs; TEN.hs = '2309.10'; if (typeof saveTen === 'function') saveTen(); if (typeof tenantToD === 'function') try { tenantToD(); } catch (e) {} if (typeof render === 'function') render(); });
  for (let i = 0; i < 4; i++) { await page.waitForTimeout(1400); await page.evaluate(() => V103STEP03()); }
  await L.go(page, 'ops:reg', 2500);
  console.log('before', before, JSON.stringify(await page.evaluate(() => ({ after: V103STEP03().total, chg: V104PROG.chg(), line: (document.querySelector('.v104p-chg') || {}).textContent || 'no-line' })), null, 1));
  // 元に戻す
  await page.evaluate(() => { TEN.hs = TEN.v104hs0 || '4823.90'; delete TEN.v104hs0; if (typeof saveTen === 'function') saveTen(); try { tenantToD(); } catch (e) {} render(); });
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(1400); await page.evaluate(() => V103STEP03()); }
  console.log('restored', await page.evaluate(() => V103STEP03().total + ' ' + V104PROG.chgLine(V104PROG.chg())));
  // 比べる
  await L.go(page, 'cty', 2500);
  const b = page.locator('[data-v104p-cmp]');
  console.log('cmp btn', await b.count());
  if (await b.count()) { await b.click(); await page.waitForTimeout(6000); }
  console.log(JSON.stringify(await page.evaluate(() => ({ cs: { chosen: TEN.ctySel.chosen, chosenAt: TEN.ctySel.chosenAt, rec: (TEN.ctySel.rec || []).map(r => r.c + ':' + (r.sc && r.sc.total)), top: TEN.ctySel.top, targets: TEN.targets }, s2: V104PROG.s2(), jny2: (() => { const s = RDX.jnyNow().S[1]; return s.n + '/' + s.m + ' ' + s.it.map(x => (x.ok ? '✓' : '✗') + x.t).join(' | '); })() })), null, 1));
  console.log((await L.text(page, '.stage')).slice(0, 700));
  await L.shot(page, __dirname + '/t7_cty.png');
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), JSON.stringify(await page.evaluate(() => V104PROG.errs)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
