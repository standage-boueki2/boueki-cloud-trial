// 資料を登録 → ヒアリングに答える（ANS のキー＝FILL.cur.k）→ 商品情報の表と TEN を出す
const L = require('../../tools/lib.cjs');
const file = process.argv[2];
const ANS = JSON.parse(process.argv[3] || '{}');
const shot = process.argv[4];
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-ITEM-' + Math.random().toString(36).slice(2, 6).toUpperCase(), co: 'テスト商事株式会社', who: '大森' } });
  await L.enter(page);
  await L.registerByUpload(page, file, 7000);
  const st = () => page.evaluate(() => ({ on: FILL && FILL.on, k: FILL && FILL.cur && FILL.cur.k, ex: FILL && FILL.cur && FILL.cur.ex, n: FILL && FILL.cur && FILL.cur.n }));
  await page.evaluate(() => window.scrollTo(0, 0));
  const b = await page.$('#rdfill'); if (b) { await b.click(); await page.waitForTimeout(1500); }
  const seen = {};
  for (let i = 0; i < 24; i++) {
    const s = await st();
    if (!s.on || !s.k) break;
    seen[s.k] = (seen[s.k] || 0) + 1;
    const a = (ANS[s.k] && seen[s.k] === 1) ? ANS[s.k] : (seen[s.k] > 1 ? 'あとで' : 'わからない');
    console.log(`Q${i} ${s.k} [${s.n}] ex=${s.ex} -> ${a}`);
    await page.fill('#fans', a); await page.keyboard.press('Enter'); await page.waitForTimeout(1400);
  }
  const t = await page.evaluate(() => JSON.stringify({ cat: TEN.cat, src: TEN.src, strengths: TEN.strengths, compTitle: TEN.compTitle, compCols: TEN.compCols, compRows: TEN.compRows, dimRows: TEN.dimRows, dimCols: TEN.dimCols, attrs: TEN.v68attrs, ctn: TEN.ctn }));
  console.log('TEN', t);
  await L.go(page, 'item', 3000);
  const tx = await L.text(page, '.stage');
  const i = tx.search(/成分|材質|原材料/);
  console.log('ITEM', tx.slice(Math.max(0, i - 200), i + 900).replace(/\n+/g, ' | '));
  if (shot) await L.shots(page, __dirname + '/' + shot, 6);
  console.log('errors', JSON.stringify(log.errors).slice(0, 800));
  await browser.close();
})().catch((e) => { console.error(String((e && e.stack) || e).slice(0, 900)); process.exit(1); });
