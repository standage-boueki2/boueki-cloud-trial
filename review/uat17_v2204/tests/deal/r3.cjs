const L = require('../../tools/lib.cjs');
const CASES = [
  { k: 'A', rows: [["600個以上", "US$4.80"], ["1,000個以上", "US$4.30"]], moq: '600個', q: [[600, '2,880'], [1000, '4,300']] },
  { k: 'B', rows: [["1,000本以上", "US$2.20"], ["5,000本以上", "US$1.95"]], moq: '1,000本', q: [[1000, '2,200'], [5000, '9,750']] },
  { k: 'F', rows: [["200セット以上", "US$18.50"], ["1,000セット以上", "US$16.00"]], moq: '200セット', q: [[200, '3,700'], [1000, '16,000']] },
  { k: 'G', rows: [["50セット以上", "US$12.00"], ["100セット以上", "US$10.50"]], moq: '50セット', q: [[100, '1,050'], [99, '1,188']] },
  { k: 'H', rows: [["300袋以上", "US$4.50"], ["500袋以上", "US$4.00"]], moq: '300袋', q: [[300, '1,350'], [500, '2,000']] },
  { k: 'X(曖昧な表)', rows: [["おやつ 300袋以上 FOB", "US$4.50"], ["おやつ 500袋以上 FOB", "US$4.00"]], moq: '300袋', q: [[500, '2,000']] },
];
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BC-DEAL-B001', co: '株式会社テスト', who: '大森' } });
  await L.enter(page);
  await L.registerByUpload(page, '商品情報_食品_food_honey.xlsx');
  const out = [];
  for (const C of CASES) {
    await page.evaluate((C) => {
      TEN.priceCols = ["数量帯", "単価"]; TEN.priceRows = C.rows; TEN.moq = C.moq; TEN.pay = "T/T 前払い"; TEN.v101q = {}; TEN.shipEdit = undefined; TEN.v104ed = undefined;
      TEN.targets = ["シンガポール", "香港", "台湾"];
      if (!(TEN.myBuyers || []).length) window.v101addDealBuyer(TEN, { name: "Four Seas Mercantile Ltd.", cty: "香港", biz: "輸入商社" });
      saveTen(); syncTenant();
    }, C);
    const before = await page.evaluate(() => ({ up: D.ship.unitPrice, tot: D.ship.total, qty: D.ship.qty, cty: D.ship.country }));
    for (const [n, want] of C.q) {
      const pid = await page.evaluate(() => (V101DEAL.partners(TEN)[0] || {}).id);
      await page.evaluate((pid) => window.v101dealQuote(pid), pid);
      await page.waitForTimeout(700);
      await page.fill('#v101dqQty', String(n));
      await page.dispatchEvent('#v101dqQty', 'input'); await page.dispatchEvent('#v101dqQty', 'change');
      await page.waitForTimeout(250);
      await page.click('[data-v101-deal-qsave]');
      await page.waitForTimeout(700);
      const r = await page.evaluate(() => { const S = D.ship; return { no: S.no, buyer: S.buyer, cty: S.country, qty: S.qty, up: S.unitPrice, tot: S.total, val: (S.docRows.ex.find((x) => x[0] === 'Validity') || [])[1], tg: TEN.targets.join('・') }; });
      out.push(`${C.k} ${n}: ${r.tot.replace(/[^\d,]/g, '') === want ? 'OK ' : 'NG '} want $${want} got ${r.up}×${r.qty}=${r.tot} buyer=${r.buyer}(${r.cty}) no=${r.no} val=${r.val} targets=${r.tg} [before ${before.qty} ${before.up} ${before.tot} ${before.cty}]`);
      await page.evaluate(() => { document.querySelectorAll('[data-v101-deal-x]').forEach((b) => b.click()); });
    }
  }
  console.log(out.join('\n'));
  console.log('S7', JSON.stringify(await page.evaluate(() => { const R = RDX.jnyNow(); const s = R.S[6]; return { n: s.n, m: s.m, pct: s.pct, it0: s.it[0].t, note: (s.note || '').slice(0, 120) }; })));
  console.log('NO', JSON.stringify(await page.evaluate(() => {
    const base = JSON.parse(JSON.stringify(TEN));
    const mk = (i, sku) => { const x = JSON.parse(JSON.stringify(base)); x.uid = 'u' + i; x.sku = sku; x.item = '商品' + i; x.v104no = ''; x.coEn = ''; return x; };
    const Ls = [mk(2, ''), mk(3, ''), mk(4, '6204ZZ'), mk(5, '')];
    Ls.forEach((x) => { TENS.push(x); });
    const res = Ls.map((x) => { const d = tenantToD(x); return [x.sku || '-', d.ship && d.ship.no, d.ship && V104DEAL.docNo(d.ship, 'PI')]; });
    const again = Ls.map((x) => tenantToD(x).ship.no);
    const keep = TENS.filter((x) => Ls.indexOf(x) < 0); TENS.length = 0; keep.forEach((x) => TENS.push(x));
    return { res, again, cur: [D.ship.no, V104DEAL.docNo(D.ship, 'PI')] };
  })));
  console.log('errs', JSON.stringify(await page.evaluate(() => V104DEAL.errs)), JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
