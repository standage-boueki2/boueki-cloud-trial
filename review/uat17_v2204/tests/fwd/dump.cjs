const fs = require('fs'); const path = require('path');
const L = require('../../tools/lib.cjs');
(async () => {
  const acct = { code: 'FWD-2026', co: 'デモ物流株式会社', who: '大森', role: 'fwd' };
  const mock = { fwdBlob: JSON.parse(fs.readFileSync(path.join(L.SP, 'tools', 'fwd_fixture.json'), 'utf8')) };
  const { browser, page, log } = await L.open({ acct, mock });
  await L.enter(page);
  const nav = await page.evaluate(() => RDX.NAV_F.map(g => g.items.map(i => i[0] + '=' + i[1]).join(' | ')));
  console.log(nav.join('\n'));
  const keys = (process.argv[2] || '').split(',').filter(Boolean);
  for (const k of keys) {
    await L.go(page, k, 2500);
    const t = await L.text(page, '.stage');
    fs.writeFileSync(__dirname + '/t_' + k.replace(/[:]/g, '_') + '.txt', t);
    console.log('==', k, t.length);
  }
  const st = await page.evaluate(() => ({ rates: FWDB.rates.length, reqs: FWDB.reqs.length, cos: [...new Set(FWDB.rates.map(r => r.co))] }));
  console.log(JSON.stringify(st));
  console.log(JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
