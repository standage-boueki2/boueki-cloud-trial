const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page, log, csp } = await openFwd();
  await L.go(page, 'frates', 3000);
  const box = await page.evaluate(() => { const b = document.querySelector('.v104fobox'); return b ? b.innerText : 'nobox'; });
  console.log('RATES BOX\n', box);
  await L.shot(page, __dirname + '/s5_rates.png');
  // この行を直す → 欄に入る → 運賃を 11,800 にして追加 → 突出の行が置き換わる
  await page.click('.v104fobox [data-v104fix]'); await page.waitForTimeout(1500);
  const f = await page.evaluate(() => ['frPol', 'frPod', 'frMode', 'frPrice', 'frTt'].map((k) => k + '=' + (document.getElementById(k) || {}).value + (k === 'frPrice' ? '(' + document.getElementById(k).placeholder + ')' : '')).join(' '));
  console.log('FORM', f);
  await page.fill('#frPrice', '11800'); await page.click('#frAdd'); await page.waitForTimeout(2500);
  const after = await page.evaluate(() => ({ outs: V104FWD.allOuts().length, pk: FWDB.rates.filter((r) => r.pod === 'ポートケラン').map((r) => r.co + ' ' + r.price), my: (() => { const r = FWDB.reqs.find((x) => x.id === 'RQ-MYPK01'); return r.legs[0].offers.map((o) => o.co + ' ' + o.quote.total); })(), hist: FWDB.hist.slice(-2).map((h) => h.d) }));
  console.log('AFTER', JSON.stringify(after));
  // 明細（MYPK01 は直した後なので、別の依頼で突出を作り直さずに案件・ホーム・ベルを見る）
  await L.go(page, 'fhome', 2500);
  const home = await page.evaluate(() => document.querySelector('#well').innerText);
  console.log('HOME reasons:', (home.match(/どの会社[^\n]{0,80}/g) || []).join(' | '));
  const bell = await page.evaluate(() => { const b = document.getElementById('bell'); return b ? b.getAttribute('aria-label') : ''; });
  console.log('BELL', bell.slice(0, 200));
  await L.go(page, 'finbox', 2500);
  const task = await page.evaluate(() => { const t = document.querySelector('.k-v92ts'); const tile = [...document.querySelectorAll('#well *')].find((x) => x.children.length === 0 && /^理由：/.test((x.textContent || '').trim())); return (t ? t.textContent : '') + ' || ' + (tile ? tile.textContent : ''); });
  console.log('TASK', task);
  console.log('V errs', JSON.stringify(await page.evaluate(() => V104FWD.errs)));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
