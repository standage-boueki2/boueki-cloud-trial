const L = require('../../tools/lib.cjs');
const F = __dirname + '/files/';
(async () => {
  const { browser, page, log } = await L.open({ profile: 'prog_honey', acct: { code: 'BC-PROG-HONY01', co: 'テスト蜂蜜', who: '大森' } });
  await L.enter(page);
  const has = await page.evaluate(() => typeof TEN !== 'undefined' && TEN && /はちみつ/.test(TEN.item || ''));
  if (!has) {
    await L.registerByUpload(page, F + '商品情報_食品_food_honey.xlsx');
    await page.evaluate(() => { const b = Array.from(document.querySelectorAll('button')).find(x => /すべて登録する|反映して進める/.test(x.innerText)); if (b) b.click(); });
    await page.waitForTimeout(3000);
  }
  await L.go(page, 'cty', 3000);
  const conf = await page.evaluate(() => ((TEN.ctySel || {}).chosen || []).length);
  if (!conf) {
    await L.clickText(page, 'AI商社マンにおまかせ（1クリック）'); await page.waitForTimeout(6000);
    console.log((await L.text(page, '.stage')).slice(0, 400));
    await page.evaluate(() => { const b = Array.from(document.querySelectorAll('button')).find(x => /この\d か国で確定する|この\dか国で確定する/.test(x.innerText)); if (b) b.click(); });
    await page.waitForTimeout(2500);
  }
  console.log(JSON.stringify(await page.evaluate(() => ({ cs: JSON.stringify(TEN.ctySel).slice(0, 200), jny: RDX.jnyNow().S.map(s => s.no + ':' + s.n + '/' + s.m) }))));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
