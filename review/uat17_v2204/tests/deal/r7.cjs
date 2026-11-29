const L = require('../../tools/lib.cjs');
const ship = (page) => page.evaluate(() => { const S = D.ship; return `${S.buyer} ${S.qty} ${S.unitPrice} ${S.total} q=${!!S.v104q} skip=${S.v104qSkip ? S.v104qSkip.why : ''}`; });
(async () => {
  const { browser, page, log } = await L.open({ profile: 'deal_e', acct: { code: 'BC-DEAL-E001', co: '株式会社テスト', who: '大森' } });
  const csp = []; page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) csp.push(m.text().slice(0, 160)); });
  await L.enter(page);
  console.log('start  ', await ship(page));
  // 受注内容を編集（ステップ1）で数量を 800 に
  await L.go(page, 'ops:doc', 2500);
  await page.evaluate(() => { try { openStepEdit(0); } catch (e) { console.error(e); } });
  await page.waitForTimeout(800);
  const opened = await page.$('#seQ');
  if (opened) {
    await page.fill('#seQ', '800袋'); await page.dispatchEvent('#seQ', 'input'); await page.dispatchEvent('#seQ', 'change');
    await page.waitForTimeout(300);
    await page.click('#seGo'); await page.waitForTimeout(2000);
    console.log('edit800', await ship(page), JSON.stringify(await page.evaluate(() => TEN.shipEdit && { b: TEN.shipEdit.buyer, q: TEN.shipEdit.qty })));
    console.log('edit800 orders', await page.evaluate(() => JSON.stringify(dashOrders([])).slice(0, 160)), '| line:', await page.evaluate(() => { const x = document.querySelector('[data-v104-deal-pi]'); return x ? x.innerText.slice(0, 80) : 'NONE'; }), '| b103:', await page.evaluate(() => !!D.ship.v103buyer));
  } else console.log('NO EDIT DIALOG');
  // あとで見積の下書きを 300 で保存 → 下書きが入る
  const pid = await page.evaluate(() => (V101DEAL.partners(TEN)[0] || {}).id);
  await page.evaluate((pid) => window.v101dealQuote(pid), pid); await page.waitForTimeout(700);
  await page.fill('#v101dqQty', '300'); await page.dispatchEvent('#v101dqQty', 'input'); await page.waitForTimeout(200);
  await page.click('[data-v101-deal-qsave]'); await page.waitForTimeout(1200);
  console.log('draft300', await ship(page), '| miss:', await page.evaluate(() => (document.querySelector('.v101d-miss') || {}).innerText));
  await page.evaluate(() => document.querySelectorAll('[data-v101-deal-x]').forEach((b) => b.click()));
  // 分析の「受注」に数えない
  console.log('orders', await page.evaluate(() => { try { const r = dashOrders([]); return JSON.stringify(r).slice(0, 200); } catch (e) { return 'ERR ' + e.message; } }));
  // 画面を回る
  for (const k of ['dash:home', 'deal', 'ops:doc', 'ops:reg', 'dash:rep', 'db', 'item', 'today', 'rm', 'ai', 'dash:prod']) {
    await L.go(page, k, 1800);
  }
  console.log('jny S7', JSON.stringify(await page.evaluate(() => { const s = RDX.jnyNow().S[6]; return [s.n, s.m, s.pct, s.it[0].t.slice(0, 60)]; })));
  console.log('errs', JSON.stringify(await page.evaluate(() => V104DEAL.errs)), JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
