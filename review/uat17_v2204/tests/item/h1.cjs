const L = require('../../tools/lib.cjs');
const file = process.argv[2] || '商品情報_UAT_H_dog.xlsx';
const ANS = JSON.parse(process.argv[3] || '{}');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-ITEM-' + Math.random().toString(36).slice(2, 6).toUpperCase(), co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.registerByUpload(page, file, 7000);
  const st = () => page.evaluate(() => ({ on: FILL && FILL.on, k: FILL && FILL.cur && FILL.cur.k, q: FILL && FILL.cur && String(FILL.cur.q || '').replace(/<[^>]+>/g, '').slice(0, 140), ex: FILL && FILL.cur && FILL.cur.ex, n: FILL && FILL.cur && FILL.cur.n, cat: TEN && TEN.cat, item: TEN && TEN.item }));
  console.log('after upload', JSON.stringify(await st()));
  await page.evaluate(() => window.scrollTo(0, 0));
  const b = await page.$('#rdfill'); if (b) { await b.click(); await page.waitForTimeout(1500); }
  console.log('start', JSON.stringify(await st()));
  for (let i = 0; i < 22; i++) {
    const s = await st();
    if (!s.on || !s.k) break;
    const exShown = await page.evaluate(() => { const e = document.querySelector('#fans'); return e ? e.getAttribute('placeholder') : null; });
    console.log(`Q${i} k=${s.k} n=${s.n} | q=${s.q} | ex=${s.ex} | ph=${exShown}`);
    const a = ANS[s.k] || 'わからない';
    await page.fill('#fans', a); await page.keyboard.press('Enter'); await page.waitForTimeout(1300);
  }
  const t = await page.evaluate(() => JSON.stringify({ strengths: TEN.strengths, compRows: TEN.compRows, compTitle: TEN.compTitle, dimRows: TEN.dimRows, extraQA: TEN.extraQA }));
  console.log('TEN', t.slice(0, 2500));
  console.log('errors', JSON.stringify(log.errors).slice(0, 800));
  await browser.close();
})().catch((e) => { console.error(String((e && e.stack) || e).slice(0, 900)); process.exit(1); });
