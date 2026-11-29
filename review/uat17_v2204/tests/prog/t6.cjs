const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'prog_pet', acct: { code: 'BC-PROG-PET01', co: 'テストprog_pet', who: '大森' } });
  await L.enter(page);
  await L.go(page, 'ops:reg', 3500);
  console.log(await page.evaluate(() => { const b = document.getElementById('v100fReg'); const el = Array.from(b.querySelectorAll('*')).find(x => /非該当として記録/.test(x.textContent || '') && x.children.length < 4); return el ? el.outerHTML.slice(0, 900) : 'none'; }));
  const el = await page.$('#v100fReg'); await el.screenshot({ path: __dirname + '/t6.png' });
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
