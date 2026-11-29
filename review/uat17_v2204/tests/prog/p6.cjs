const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  const probe = async (lbl) => console.log(lbl, JSON.stringify(await page.evaluate(() => {
    let fc = null; try { fc = V96CTY && V96CTY.isFC ? V96CTY.isFC(TEN) : 'nofn'; } catch (e) { fc = 'e' + e; }
    let v68 = null; try { v68 = typeof v68regFC === 'function' ? v68regFC(TEN) : 'nofn'; } catch (e) { v68 = 'e'; }
    return { doms: V98REG.doms(TEN), fc, v68, allowedUSDA: v98regAllowed(TEN, '米国 USDA APHIS の獣医部門の輸入許可（動物由来の原料を含む時）'), tot: V103STEP03().total };
  })));
  await page.goto(L.BASE || 'http://127.0.0.1:8765/', { waitUntil: 'domcontentloaded' });
  for (let i = 0; i < 8; i++) { await page.waitForTimeout(700); try { await probe('t' + i); } catch (e) { console.log('t' + i, 'not ready'); } }
  await L.dismissFirstRun(page);
  await L.go(page, 'cty', 1500); await probe('cty');
  await L.go(page, 'ops:reg', 1500); await probe('reg');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
