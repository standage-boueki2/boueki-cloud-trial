const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T3', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.loadSample(page, 'parts');
  await L.go(page, 'db', 3000);
  // AI を擬似につなぐ：リストの頼みを記録し、ブレーキ/軸受の UAT に似た4社を返す
  await page.evaluate(() => {
    window.__sys = null; window.__calls = 0;
    window.ppReady = () => true;
    window.llmAsk = async (q, max, opts) => {
      window.__calls++;
      const o2 = V104BUY.llmAug(opts) || opts; window.__sys = o2.sys;
      if (opts && opts.task === 'ob' && /アウトバウンド担当/.test(opts.sys || '')) {
        return { txt: JSON.stringify({ insight: '香港で軸受を扱う会社は限られます', types: [], leads: [
          { name: 'N.T. Bearing Co', city: 'Hong Kong', url: 'https://ntbearing.example.hk/', biz: '産業用部品の卸', fit: 30, kb: 12, why: 'ベアリングの専門卸', basis: '公開情報', contact: 'info@ntb.hk' },
          { name: 'Hensen Bearing', city: 'Hong Kong', url: 'https://hensen.example.hk/', biz: '輸入商社', fit: 28, kb: 10, why: '軸受の輸入', basis: '公開情報', contact: '' },
          { name: 'Dah Chong Hong', city: 'Hong Kong', url: 'https://dch.example.hk/', biz: '総合商社', fit: 26, kb: 8, why: '日本ブランドの輸入販売大手', basis: '公開情報', contact: '' },
          { name: 'HKTVmall', city: 'Hong Kong', url: 'https://hktvmall.example.hk/', biz: 'EC・オンライン小売', fit: 22, kb: 6, why: '香港最大の総合 EC', basis: '公開情報', contact: '' } ] }) };
      }
      return { txt: '{}' };
    };
  });
  // 国を香港に・10社・業態は全部で作る
  await page.evaluate(() => { const c = document.getElementById('v71obC'); if (c) { const o = [...c.options].find(x => /香港/.test(x.value)); if (o) c.value = o.value; } });
  await page.click('#v71obGo');
  await page.waitForTimeout(6000);
  const a = await page.evaluate(() => {
    const S = v71obSt(); const run = S.runs[S.cur];
    return { calls: window.__calls, sysTail: (window.__sys || '').slice(-420), runs: S.runs.length, how: run.how, v104: run.v104, key: run.v104key,
      leads: run.leads.map(l => l.name + ' fit' + l.fit + ' pts' + l.pts + ' ind=' + JSON.stringify(l.v104ind)),
      few: (document.querySelector('[data-v104b-few]') || {}).innerText, inds: [...document.querySelectorAll('[data-v104b-ind]')].map(x => x.textContent) };
  });
  console.log(JSON.stringify(a, null, 1));
  await L.shot(page, __dirname + '/t657a.png');
  // 同じ条件でもう一度 → AI を呼ばずに前のリスト
  const n0 = await page.evaluate(() => window.__calls);
  await page.click('#v71obGo');
  await page.waitForTimeout(2500);
  const b = await page.evaluate(() => ({ calls: window.__calls, runs: v71obSt().runs.length, reuse: (document.querySelector('[data-v104b-reuse]') || {}).innerText }));
  console.log('second', n0, JSON.stringify(b));
  // 作り直す
  await page.click('[data-v104b-rebuild]');
  await page.waitForTimeout(5000);
  const c = await page.evaluate(() => ({ calls: window.__calls, runs: v71obSt().runs.length, reuse: !!document.querySelector('[data-v104b-reuse]') }));
  console.log('rebuild', JSON.stringify(c));
  console.log('errs', JSON.stringify(await page.evaluate(() => V104BUY.errs)), JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
