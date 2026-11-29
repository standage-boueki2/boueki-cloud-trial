const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T6', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.loadSample(page, 'food');
  await L.go(page, 'ops:reg', 3500);
  const real = await page.evaluate(() => ({ dt: document.querySelectorAll('p.v92o-dt').length, v85: document.querySelectorAll('span.v85doc-ok,span.v85doc-q').length, added: document.querySelectorAll('[data-v104b-src]').length }));
  console.log('real', JSON.stringify(real));
  const r = await page.evaluate(async () => {
    const box = document.createElement('div'); box.id = 'v104test';
    box.innerHTML = '<p class="v92o-dt"><span data-noi18n>出どころ</span>：シンガポール 消費者製品安全室（CPSO）『List of Controlled Goods』（2026-06-23 更新）　確認済み 2026-11-08</p>'
      + '<p class="v92o-dt"><span>出どころ</span>：<a href="https://www.jetro.go.jp/">JETRO</a>　確認済み 2026-11-08</p>'
      + '<div class="cell">シンガポール 消費者製品安全室（CPSO）『List of Controlled Goods』（2026-06-23 更新） <span class="v85doc-ok">確認済み 2026-11-08</span>／<a href="https://x.example/">リンクあり</a> <span class="v85doc-ok">確認済み</span>／香港 海關『Import and Export Ordinance』 <span class="v85doc-q">要確認</span></div>';
    (document.querySelector('.stage') || document.body).prepend(box);
    V104BUY.fixSrc();
    return [...box.querySelectorAll('[data-v104b-src]')].map(x => x.innerText + ' :: ' + [...x.querySelectorAll('a')].map(a => a.href).join(' | '));
  });
  console.log(JSON.stringify(r, null, 1));
  await page.evaluate(() => document.getElementById('v104test').scrollIntoView());
  await L.shot(page, __dirname + '/t621.png');
  console.log('errs', JSON.stringify(await page.evaluate(() => V104BUY.errs)), JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
