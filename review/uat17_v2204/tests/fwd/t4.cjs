const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page, log, csp } = await openFwd();
  await L.go(page, 'finbox', 3500); await page.waitForTimeout(800);
  // 受信箱の「この見積案で回答」
  await page.click('[data-v104ans="RQ-ATK4O3"]'); await page.waitForTimeout(1800);
  const sh = await page.evaluate(() => { const s = document.getElementById('v33sheet'); return s ? s.innerText : 'nosheet'; });
  console.log(sh.slice(0, 1800));
  await L.shot(page, __dirname + '/s4_sheet.png');
  // 香港にスポット見積：¥33,000・6日
  await page.evaluate(() => { const b = [...document.querySelectorAll('.v104fspot')].find((x) => x.getAttribute('data-cty') === '香港'); const set = (k, v) => { const e = b.querySelector(`[data-k="${k}"]`); e.value = v; }; set('total', '33000'); set('tt', '6'); set('memo', '12/10 カットの本船'); });
  await page.evaluate(() => { const b = [...document.querySelectorAll('.v104fspot')].find((x) => x.getAttribute('data-cty') === '香港'); b.querySelector('[data-v104spotgo]').click(); });
  await page.waitForTimeout(2500);
  const st = await page.evaluate(() => { const r = FWDB.reqs.find((x) => x.id === 'RQ-ATK4O3'); const l = r.legs.find((x) => x.cty === '香港'); return { spot: FWDB.spot, offers: l.offers.map((o) => o.co + ' ' + o.quote.total + ' [' + (o.tags || []).join(',') + '] ' + o.score), rec: l.rec, sel: l.sel, why: l.recWhy, st: v101fOwnSt(r).kind, cell: v101fCellParts(r).own, msgs: r.msgs.slice(-1) }; });
  console.log(JSON.stringify(st, null, 1));
  await page.evaluate(() => { const x = document.querySelector('#v33sheet [data-v33x]'); if (x) x.click(); });
  await page.waitForTimeout(1500);
  const row = await page.evaluate(() => { const tr = document.querySelector('#well tr[data-v99rid="RQ-ATK4O3"]'); return tr ? tr.innerText.replace(/\s+/g, ' ') : 'none'; });
  console.log('ROW', row);
  // 再読込（組み直し）でも残るか：fwdReevalPending と fwdLegBuild
  const kept = await page.evaluate(() => { fwdReevalPending(); const r = FWDB.reqs.find((x) => x.id === 'RQ-ATK4O3'); const l = r.legs.find((x) => x.cty === '香港'); const nl = fwdLegBuild('香港', '香港', 'LCL', 2, '', ''); return { after: l.offers.map((o) => o.co + ' ' + o.quote.total), build: nl.offers.map((o) => o.co + ' ' + o.quote.total) }; });
  console.log('KEPT', JSON.stringify(kept));
  console.log('dialogs', JSON.stringify(log.console.filter((x) => /dialog/.test(x)).slice(0, 3)));
  console.log('V errs', JSON.stringify(await page.evaluate(() => V104FWD.errs)));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
