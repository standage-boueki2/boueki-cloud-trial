const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page, log, csp } = await openFwd();
  // 台風の時期に組んだ写し（l.delay=1 が残っている）を再現
  await page.evaluate(() => { const r = FWDB.reqs.find((x) => x.id === 'RQ-TW0001'); r.legs[0].delay = 1; const r2 = FWDB.reqs.find((x) => x.id === 'RQ-GD58PN'); });
  await L.go(page, 'finbox', 3000);
  const d = await page.evaluate(() => {
    const r = FWDB.reqs.find((x) => x.id === 'RQ-TW0001'), r2 = FWDB.reqs.find((x) => x.id === 'RQ-TW0002');
    const cell = (id) => { const tr = document.querySelector('#well tr[data-v99rid="' + id + '"] td[data-lb="日数"]'); return tr ? tr.innerText.replace(/\s+/g, ' ') : ''; };
    return { tw1: JSON.stringify(v99fReqDays(r)), tw2: JSON.stringify(v99fReqDays(r2)), cell1: cell('RQ-TW0001'), cell2: cell('RQ-TW0002'), off: JSON.stringify(v99fOfferDays(r.legs[0].offers[0], r.legs[0])) };
  });
  console.log(JSON.stringify(d, null, 1));
  await page.evaluate(() => { document.querySelectorAll('#well details').forEach((x) => { x.open = true; }); });
  const t = await page.evaluate(() => document.querySelector('#well').innerText);
  console.log('AUTO', (t.match(/AI自動回答\n\n\d+件[\s\S]{0,200}/) || [''])[0].replace(/\n+/g, ' '));
  console.log('古い見直し', /古い見直し/.test(t));
  await page.click('button.v99frid[data-v99rid="RQ-TW0001"]'); await page.waitForTimeout(2000);
  const dt = await page.evaluate(() => document.getElementById('dw').innerText);
  console.log('DET days', (dt.match(/[^\n]*約\d+日[^\n]*/g) || []).slice(0, 6).join(' | '));
  console.log('V errs', JSON.stringify(await page.evaluate(() => V104FWD.errs)));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
