const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T7', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.loadSample(page, 'food');
  await L.go(page, 'deck', 3500);
  const before = await page.evaluate(() => [...document.querySelectorAll('.k-cover .k-cvb li')].map(x => x.textContent));
  console.log('before', JSON.stringify(before));
  // 表紙のバッジの控え（v101cover）に「のみ」の強みが残っている状態＋その主張を根拠確認で外した
  await page.evaluate(() => {
    const T = TEN; T.deck3 = T.deck3 || {}; T.deck3.last = { lang: 'en', at: new Date().toISOString(), n: 8 };
    T.deck3.v101cover = { en: { b: ['Stone-ground in Uji, Kyoto', 'Made only with first-flush organic leaves', 'JAS Organic certified'] } };
    T.deck3.plans = { en: { dropped: [{ path: 'hero.badges.1', txt: 'Made only with first-flush organic leaves', why: '根拠に無い限定の言い切り（のみ）' }] } };
    render();
  });
  await page.waitForTimeout(2500);
  const after = await page.evaluate(() => ({ li: [...document.querySelectorAll('.k-cover .k-cvb li')].map(x => x.textContent), note: (document.querySelector('[data-v104b-cvn]') || {}).textContent, n: V104BUY.n.cover }));
  console.log('after', JSON.stringify(after));
  await page.evaluate(() => { const c = document.querySelector('.k-cover'); if (c) c.scrollIntoView({ block: 'center' }); });
  await L.shot(page, __dirname + '/t611.png');
  console.log('errs', JSON.stringify(await page.evaluate(() => V104BUY.errs)), JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
