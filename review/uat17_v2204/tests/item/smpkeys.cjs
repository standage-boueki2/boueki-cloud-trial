const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page } = await L.open({ acct: { code: 'BC-ITEM-K', co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await page.evaluate(() => { try { RDX.goKey('up'); } catch (e) {} }); await page.waitForTimeout(2000);
  await page.evaluate(() => { const b = Array.from(document.querySelectorAll('button')).find((x) => x.innerText.replace(/\s+/g, '') === 'サンプルで試す'); if (b) b.click(); }); await page.waitForTimeout(1500);
  console.log(JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll('button.smp')).map((b) => (b.dataset.smp || b.dataset.smp2) + ':' + b.innerText.replace(/\s+/g, ' ').slice(0, 20)))));
  await browser.close();
})();
