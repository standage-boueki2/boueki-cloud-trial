const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  await L.go(page, 'ops:reg', 3500);
  const box = await page.$('#v100fReg'); await box.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
  await box.screenshot({ path: __dirname + '/t2_box.png' });
  console.log(await page.evaluate(() => { const p = document.querySelector('.v104p-brk'); return p ? p.outerHTML + ' | disp=' + getComputedStyle(p.querySelector('span')).display : 'none'; }));
  // click "確かめました" for USDA (x item)
  const xb = await page.$('#v100fReg [data-v100f="x"]');
  await xb.click(); await page.waitForTimeout(800);
  console.log('dlg:', await page.evaluate(() => { const d = document.getElementById('dw'); return d ? d.dataset.open + ' :: ' + document.getElementById('pn').innerText.slice(0, 500) : 'nodlg'; }));
  await page.screenshot({ path: __dirname + '/t2_dlg.png' });
  // fill memo and save
  await page.fill('#v90regEvMemo', '輸入者に確認：動物由来の原料は使っていないため不要');
  await page.click('[data-act="v90reg.evsave"]'); await page.waitForTimeout(1200);
  console.log('after save:', await page.evaluate(() => { const b = document.getElementById('v100fReg'); return b.innerText.slice(0, 900); }));
  console.log(JSON.stringify(await page.evaluate(() => ({ s3: V103STEP03().done + '/' + V103STEP03().total, rec: JSON.stringify(TEN.v100reg), n: V104PROG.n, errs: V104PROG.errs }))));
  // self item: click 確かめました (self) -> self-declare
  const sb = await page.$('#v100fReg [data-v100f="self"]');
  await sb.click(); await page.waitForTimeout(800);
  console.log('dlg2:', await page.evaluate(() => document.getElementById('pn').innerText.slice(0, 400)));
  await page.click('[data-act="v90reg.evself"]'); await page.waitForTimeout(1200);
  console.log('after self:', await page.evaluate(() => document.getElementById('v100fReg').innerText.slice(0, 1200)));
  await box.screenshot({ path: __dirname + '/t2_box2.png' }).catch(() => {});
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
