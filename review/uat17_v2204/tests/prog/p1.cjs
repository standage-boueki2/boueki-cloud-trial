const L = require('../../tools/lib.cjs');
const F = __dirname + '/files/';
const file = process.argv[2] || '商品情報_その他_other_pet.xlsx', prof = process.argv[3] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  const has = await page.evaluate(() => typeof TEN !== 'undefined' && TEN && TEN.item);
  if (!has) {
    await L.registerByUpload(page, F + file);
    console.log((await L.text(page, '.stage')).slice(0, 600));
    // すべて登録する
    await page.evaluate(() => { const b = Array.from(document.querySelectorAll('button')).find(x => /すべて登録する|反映して進める/.test(x.innerText)); if (b) b.click(); });
    await page.waitForTimeout(3000);
  }
  const st = await page.evaluate(() => ({ item: TEN.item, cat: TEN.cat, ctySel: JSON.stringify(TEN.ctySel || {}).slice(0, 300), jny: RDX.jnyNow().S.map(s => s.no + ':' + s.n + '/' + s.m) }));
  console.log(JSON.stringify(st));
  console.log(JSON.stringify(log.errors.slice(0, 3)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
