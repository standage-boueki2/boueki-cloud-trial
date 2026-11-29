const { openAdm } = require('./fx.cjs');
(async () => {
  const mobile = process.argv.includes('mobile'), en = process.argv.includes('en');
  const X = await openAdm({ mobile });
  const { page, log } = X;
  const tabs = await page.evaluate(() => [...new Set([...document.querySelectorAll('button, a, [role=tab]')].filter((x) => x.offsetParent && /^(毎日の作業|利用とコスト|AI|連携・通知)$/.test(x.textContent.trim())).map((x) => x.textContent.trim()))]);
  const out = [];
  for (const t of tabs) {
    await page.evaluate((t) => { const b = [...document.querySelectorAll('button, a, [role=tab]')].find((x) => x.offsetParent && x.textContent.trim() === t); if (b) b.click(); }, t);
    await page.waitForTimeout(1500);
    const hw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    out.push(t + ' hscroll=' + hw);
  }
  if (en) { await page.evaluate(() => { const s = document.getElementById('lang'); if (s) { s.value = 'en'; s.dispatchEvent(new Event('change', { bubbles: true })); } }); await page.waitForTimeout(3000); out.push('en banner: ' + ((document => 0) && await page.evaluate(() => ((document.querySelector('#v65a-admcard > p') || {}).textContent || '').slice(0, 160)))); }
  const st = await page.evaluate(() => ({ v104: V104ADM.errs, v103: V103ADM.errs, act7: !!document.getElementById('v103admAct7'), kpiWhy: !!document.getElementById('v103admKpiWhy'), ver: BC20_VER }));
  console.log(out.join('\n'));
  console.log(JSON.stringify(st));
  console.log('pageerrors', JSON.stringify(log.errors.slice(0, 5)), 'csp', X.csp.filter((c) => !/murc-kawasesouba/.test(c)).length);
  if (mobile) await page.screenshot({ path: __dirname + '/s_mobile.png' });
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
