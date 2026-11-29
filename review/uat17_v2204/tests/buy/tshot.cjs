const L = require('../../tools/lib.cjs');
(async () => {
  const mobile = process.env.MOB === '1';
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T8', co: 'テスト商事株式会社', who: '大森' }, mobile });
  const csp = []; page.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) csp.push(m.text().slice(0, 200)); });
  await L.enter(page);
  await L.loadSample(page, 'parts');
  await L.go(page, 'db', 3000);
  await page.evaluate(() => {
    window.ppReady = () => true;
    window.llmAsk = async (q, max, opts) => ({ txt: JSON.stringify({ insight: '香港で軸受を扱う会社は限られます', types: [], leads: [
      { name: 'N.T. Bearing Co', city: 'Hong Kong', url: 'https://ntbearing.example.hk/', biz: '産業用部品の卸', fit: 30, kb: 12, why: 'ベアリングの専門卸', basis: '公開情報', contact: 'info@ntb.hk' },
      { name: 'Hensen Bearing', city: 'Hong Kong', url: '', biz: '輸入商社', fit: 34, kb: 14, why: '軸受の輸入', basis: '公開情報', contact: '' },
      { name: 'Dah Chong Hong', city: 'Hong Kong', url: 'https://dch.example.hk/', biz: '総合商社', fit: 26, kb: 8, why: '日本ブランドの輸入販売大手', basis: '公開情報', contact: '' },
      { name: 'HKTVmall', city: 'Hong Kong', url: 'https://hktvmall.example.hk/', biz: 'EC・オンライン小売', fit: 22, kb: 6, why: '香港最大の総合 EC', basis: '公開情報', contact: '' } ] }) });
    const c = document.getElementById('v71obC'); if (c) { const o = [...c.options].find(x => /香港/.test(x.value)); if (o) c.value = o.value; }
  });
  await page.click('#v71obGo');
  await page.waitForTimeout(6000);
  await page.evaluate(() => { const e = document.querySelector('[data-v104b-few]') || document.querySelector('#v71ob table'); if (e) e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -80); });
  await page.waitForTimeout(600);
  await L.shot(page, __dirname + '/tshot' + (mobile ? 'm' : '') + '.png');
  const ov = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  console.log('overflow', JSON.stringify(ov), 'csp', csp.length, 'errors', JSON.stringify(log.errors.slice(0, 5)), JSON.stringify(await page.evaluate(() => V104BUY.errs)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
