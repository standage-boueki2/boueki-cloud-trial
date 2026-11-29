const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'deal_e', acct: { code: 'BC-DEAL-E001', co: '株式会社テスト', who: '大森' } });
  const csp = []; page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text().slice(0, 160)); });
  await L.enter(page);
  const has = await page.evaluate(() => !!(TEN && TEN.item));
  if (!has) await L.registerByUpload(page, '商品情報_食品_food_honey.xlsx');
  await page.evaluate(() => {
    TEN.priceCols = ["数量帯", "単価"]; TEN.priceRows = [["300袋以上", "US$4.50"], ["500袋以上", "US$4.00"]]; TEN.moq = "300袋"; TEN.pay = "T/T 前払い";
    TEN.ctySel = Object.assign({}, TEN.ctySel, { chosen: ['香港', '台湾', 'シンガポール'], chosenAt: Date.now() }); TEN.targets = ['香港', '台湾', 'シンガポール'];
    delete TEN.v56docec; try { V100FLOW.setRec('_all', 'xc', false); } catch (e) {}
    if (!(TEN.myBuyers || []).length) window.v101addDealBuyer(TEN, { name: "Demeter Pet Supplies Ltd.", cty: "香港", biz: "輸入商社" });
    saveTen(); syncTenant();
  });
  // ① 規制の画面：該非判定書を求めない商品（食品）
  await L.go(page, 'ops:reg', 3500);
  const xci = async () => page.evaluate(() => { const p = document.querySelector('[data-v104-deal-xci]'); return p ? p.innerText : 'NONE'; });
  console.log('XCI1', await xci());
  await page.click('[data-v104-deal-xci] button'); await page.waitForTimeout(1500);
  console.log('XCI2', await xci(), JSON.stringify(await page.evaluate(() => ({ ec: TEN.v56docec && TEN.v56docec.st, s3: V100FLOW.step3().n + '/' + V100FLOW.step3().m }))));
  await page.click('[data-v104-deal-xci] button'); await page.waitForTimeout(1500);
  console.log('XCI3', await xci());
  // ② 見積の窓（署名・文面・PI に入る旨）
  const pid = await page.evaluate(() => (V101DEAL.partners(TEN)[0] || {}).id);
  await page.evaluate((pid) => window.v101dealQuote(pid), pid);
  await page.waitForTimeout(800);
  await page.fill('#v101dqQty', '500'); await page.dispatchEvent('#v101dqQty', 'input');
  await page.waitForTimeout(250);
  await page.click('[data-v101-deal-qsave]');
  await page.waitForTimeout(1500);
  const q = await page.evaluate(() => { const w = document.querySelector('[data-v101-deal-win="quote"]'); return { src: Array.from(w.querySelectorAll('.v101d-src')).map((x) => x.innerText).join(' / '), sig: (w.querySelector('[data-v104-deal-sig]') || {}).innerText || '', miss: (w.querySelector('.v101d-miss') || {}).innerText || '', txt: (w.querySelector('[data-v101-deal-qtxt]') || {}).value || '', topi: (w.querySelector('[data-v101-deal-topi]') || {}).innerText || '' }; });
  console.log('QSRC', q.src); console.log('QSIG', q.sig); console.log('QMISS', q.miss); console.log('QTOPI', q.topi);
  console.log('QTXT', q.txt.split('\n').slice(-6).join(' ⏎ '), '| placeholders:', (q.txt.match(/【[^】]*】/g) || []).join(','));
  await page.evaluate(() => document.querySelectorAll('[data-v101-deal-x]').forEach((b) => b.click()));
  // ③ 書類をつくる：PI の上の1行・PI の中身・書類の署名欄
  await L.go(page, 'ops:doc', 3500);
  console.log('PI', JSON.stringify(await page.evaluate(() => ({ line: (document.querySelector('[data-v104-deal-pi]') || {}).innerText || 'NONE', dO: (document.getElementById('dO') || {}).innerText.slice(0, 300) }))));
  const sg = await page.evaluate(() => { try { v85docOpen('BENE_CERT'); } catch (e) { return 'ERR ' + e.message; } return new Promise((r) => setTimeout(() => { const s = document.querySelector('.v85doc-sign'); r(s ? s.innerText + ' | rom=' + !!s.querySelector('[data-v104-deal-rom]') : 'NO SIGN'); }, 800)); });
  console.log('SIGN', sg);
  await L.shot(page, __dirname + '/r6_doc.png');
  try { await page.evaluate(() => closeDW()); } catch (e) {}
  // ④ AIバイヤー開拓の ✍ 署名
  await L.go(page, 'db', 3500);
  console.log('SIGBOX', await page.evaluate(() => { const b = document.getElementById('v79sig'); return b ? (b.querySelector('#v79s_name') || {}).value + ' | ' + ((b.querySelector('[data-v104-deal-signote]') || {}).innerText || '') : 'NONE'; }));
  // ⑤ 価格の期限を延ばす
  const ex = await page.evaluate(() => { try { v83pxExtend(); } catch (e) { return 'ERR ' + e.message; } const b = Array.from(document.querySelectorAll('[data-v83add]')).map((x) => x.textContent); const i = document.getElementById('v83pxXd'); const n = document.querySelector('[data-v104-deal-cal]'); return { b, v: i && i.value, n: n && n.textContent }; });
  console.log('EXT', JSON.stringify(ex));
  const ex2 = await page.evaluate(() => { const b = document.querySelector('[data-v83add="90"]'); if (b) b.click(); return (document.getElementById('v83pxXd') || {}).value; });
  console.log('EXT+3', ex2);
  console.log('errs', JSON.stringify(await page.evaluate(() => V104DEAL.errs)), JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
