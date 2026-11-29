const L = require('../../tools/lib.cjs');
const { makeMock } = require('../../tools/mock.cjs');
(async () => {
  const pct = +(process.argv[2] || 85);
  const base = makeMock({ acct: { co: 'テスト商事株式会社', who: '大森', st: 'active', created: Date.now() - 864e5, expires: Date.now() + 14 * 864e5, members: [], aiMode: 'solo' } });
  const onExt = async (route, url) => {
    if (!/script\.google\.com/.test(url)) return route.abort('internetdisconnected');
    let b = {}; try { b = JSON.parse(route.request().postData() || '{}'); } catch (e) { /* 無視 */ }
    if (b.op === 'air_me') return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, on: true, cap: 200, used: 40, tokCap: 1000000, tokUsed: pct * 10000, prov: 'claude' }) });
    return base.handler(route, url);
  };
  const { browser, page, log } = await L.open({ acct: { code: 'BC-TEST-0001', co: 'テスト商事株式会社', who: '大森' }, onExt });
  await L.enter(page);
  await L.go(page, 'ai', 4000);
  const r = await page.evaluate(() => ({ last: typeof V63A !== 'undefined' ? V63A.last : null, q: (document.querySelector('[data-v90q]') || {}).innerText || null, near: (document.querySelector('.v104adm-unear') || {}).textContent || null }));
  console.log(JSON.stringify(r, null, 1));
  const el = await page.$('[data-v90q]');
  if (el) { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: __dirname + '/s_user' + pct + '.png' }); }
  console.log('errors', JSON.stringify(log.errors.slice(0, 3)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
