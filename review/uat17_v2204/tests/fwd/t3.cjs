const { openFwd, L } = require('./fx.cjs');
const fs = require('fs');
(async () => {
  const { browser, page, log, csp } = await openFwd();
  await L.go(page, 'fagg', 3000);
  const opts = await page.evaluate(() => [...document.querySelectorAll('#rdaggsel option')].map((o) => o.value + ':' + o.textContent));
  console.log(opts.join('\n'));
  for (const want of ['RQ-MYPK01', 'RQ-BL1027・香港']) {
    await page.evaluate((w) => { const s = document.getElementById('rdaggsel'); const o = [...s.options].find((x) => x.textContent.indexOf(w) === 0); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); }, want);
    await page.waitForTimeout(2200);
    const t = await page.evaluate(() => { const b = document.querySelector('#well [data-rdagg]'); return b ? b.innerText : 'nobox'; });
    console.log('=====', want, '\n', t.slice(0, 1800));
    await L.shot(page, __dirname + '/s3_' + want.replace(/[・]/g, '_') + '.png');
  }
  const lane = await page.evaluate(() => { const r = [...document.querySelectorAll('#well tr')].find((tr) => /ポートケラン/.test(tr.innerText)); return r ? r.innerText : 'none'; });
  console.log('LANE', lane.slice(0, 700));
  console.log('V errs', JSON.stringify(await page.evaluate(() => V104FWD.errs)));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
