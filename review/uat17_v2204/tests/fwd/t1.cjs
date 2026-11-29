const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page, log, csp } = await openFwd();
  await L.go(page, 'finbox', 3000);
  const r = await page.evaluate(() => {
    const V = V104FWD; const out = {};
    out.errs = V.errs.slice(0, 5); out.n = V.n;
    out.outs = V.allOuts().map((x) => x.r.co + ' ' + x.r.pod + ' ' + x.r.price);
    const my = FWDB.reqs.find((r) => r.id === 'RQ-MYPK01');
    out.fr = fwdRatesFor('ポートケラン', 'LCL').map((x) => x.co + ' ' + x.price);
    const v = v80fwdLeg(my.legs[0]); out.myview = v.offers.map((o) => o.co + ' ' + o.quote.total + ' [' + o.tags.join(',') + '] ' + (o.v104out ? 'OUT' : '')); out.myrec = v.rec + ' / ' + (v.recWhy || []).join(' | ');
    const bl = FWDB.reqs.find((r) => r.id === 'RQ-BL1027'); const hk = bl.legs.find((l) => l.cty === '香港'); const vh = v80fwdLeg(hk);
    out.hk = vh.offers.map((o) => o.co + ' ' + o.quote.total + ' ' + o.rate.valid + ' [' + o.tags.join(',') + ']'); out.hkrec = vh.rec + ' / ' + (vh.recWhy || []).join(' | ');
    const at = FWDB.reqs.find((r) => r.id === 'RQ-ATK4O3'); out.cell = JSON.stringify(v101fCellParts(at)); out.st = JSON.stringify(v101fStLabel(at)).slice(0, 300);
    out.cellMy = JSON.stringify(v101fCellParts(my)).slice(0, 400);
    out.auto = JSON.stringify(v90fAutoSplit());
    out.days = JSON.stringify(v99fReqDays(at));
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
