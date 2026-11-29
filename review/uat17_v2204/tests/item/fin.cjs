const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-ITEM-FIN', co: 'テスト商事株式会社', who: '大森' } });
  const csp = []; page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text().slice(0, 160)); });
  await L.enter(page);
  await L.registerByUpload(page, '商品情報_UAT_H_dog.xlsx', 6000);
  await page.evaluate(() => { TEN.compRows = [['成分・材質', '鶏ささみ（国産）100%。内容量200g。添加物なし', '']]; TEN.compCols = ['項目', '内容', '備考']; if (typeof saveTen === 'function') saveTen(); render(); });
  for (const k of ['item', 'deck', 'up', 'ops:reg', 'dash:prod']) {
    await L.go(page, k, 2500);
    const tx = await L.text(page, '.stage');
    if (k === 'item') { const i = tx.indexOf('ペット用品の項目'); console.log('item④', i >= 0 ? tx.slice(i, i + 220).replace(/\n+/g, ' | ') : 'NOT FOUND'); const j = tx.indexOf('③ 原材料・成分表'); console.log('item③', j >= 0 ? 'title ok' : 'title NOT FOUND'); }
    console.log(k, 'len', tx.length);
  }
  await L.shot(page, __dirname + '/fin_item.png');
  console.log('TEN', JSON.stringify(await page.evaluate(() => [TEN.compRows, TEN.v68attrs, TEN.strengths])));
  console.log('csp', csp.length, csp.slice(0, 2), 'errors', JSON.stringify(log.errors).slice(0, 600), 'v104', JSON.stringify(await page.evaluate(() => V104ITEM.errs)));
  await browser.close();
})().catch((e) => { console.error(String((e && e.stack) || e).slice(0, 900)); process.exit(1); });
