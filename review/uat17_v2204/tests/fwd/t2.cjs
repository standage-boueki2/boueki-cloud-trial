const { openFwd, L } = require('./fx.cjs');
const fs = require('fs');
(async () => {
  const { browser, page, log, csp } = await openFwd();
  await L.go(page, 'finbox', 3500);
  await page.waitForTimeout(1500);
  const rows = await page.evaluate((ids) => ids.map((id) => { const tr = [...document.querySelectorAll('#well tr[data-v99rid="' + id + '"]')][0]; return tr ? id + ' :: ' + tr.innerText.replace(/\s+/g, ' ') : id + ' none'; }), ['RQ-ATK4O3', 'RQ-BL1027', 'RQ-MYPK01', 'RQ-TW0002']);
  rows.forEach((x) => console.log(x, '\n'));
  console.log(await page.evaluate(() => { const b = document.querySelector('.v104fsmpbar'); const h = document.querySelector('.v104fhow'); return (b ? b.innerText : 'nobar') + '\n' + (h ? h.innerText.slice(0, 200) : 'nohow'); }));
  await L.shots(page, __dirname + '/s2_inbox', 3);
  console.log('V errs', JSON.stringify(await page.evaluate(() => V104FWD.errs)));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
