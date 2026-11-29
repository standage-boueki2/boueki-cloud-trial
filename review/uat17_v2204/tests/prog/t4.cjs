const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ profile: 'prog_honey', acct: { code: 'BC-PROG-HONY01', co: 'テスト蜂蜜', who: '大森' } });
  await L.enter(page);
  await L.go(page, 'ops:reg', 3500);
  const info = await page.evaluate(() => ({ cty: document.getElementById('rC') && document.getElementById('rC').value, base: Array.from(document.querySelectorAll('#rO [data-v54req]')).map(b => b.dataset.v54req + ':' + b.textContent.trim()), box: document.getElementById('v100fReg').innerText.slice(0, 1500) }));
  console.log(JSON.stringify(info, null, 1));
  const b = page.locator('#rO [data-v54req]').first();
  if (await b.count()) {
    await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(800);
    console.log('dlg after base click:', await page.evaluate(() => (document.getElementById('dw') || {}).dataset ? document.getElementById('dw').dataset.open + ' :: ' + document.getElementById('pn').innerText.slice(0, 200) : 'no'));
    await page.locator('[data-act="v90reg.evcancel"]').click(); await page.waitForTimeout(500);
    console.log('still not done:', await page.evaluate(() => { const c = document.getElementById('rC').value; const nm = document.querySelector('#rO [data-v54req]').dataset.v54req; return v54rDone(c, nm); }));
  }
  const rb = page.locator('#v100fReg [data-v100f="req"]').first();
  if (await rb.count()) {
    await rb.click(); await page.waitForTimeout(800);
    console.log('dlg after box req:', await page.evaluate(() => document.getElementById('dw').dataset.open + ' :: ' + document.getElementById('pn').innerText.slice(0, 200)));
    await page.locator('[data-act="v90reg.evself"]').click(); await page.waitForTimeout(1200);
    console.log('box after self-declare:', await page.evaluate(() => document.getElementById('v100fReg').innerText.slice(0, 900)));
  }
  console.log('base rows:', await page.evaluate(() => Array.from(document.querySelectorAll('#rO .v54r-row')).map(r => r.innerText.replace(/\s+/g, ' ').slice(0, 160)).join('\n')));
  // journey bar STEP03 detail
  await page.evaluate(() => { const b = document.querySelector('#rdjny [data-jnys="2"]'); if (b) b.click(); });
  await page.waitForTimeout(800);
  console.log('bar det:', await page.evaluate(() => { const d = document.querySelector('#rdjny .k-jny-det'); return d ? d.innerText.slice(0, 900) : 'nodet'; }));
  console.log('tab:', await page.evaluate(() => Array.from(document.querySelectorAll('#well [data-onclick*="opsTab=\'reg\'"] i')).map(i => i.textContent + '|' + i.title).join(' / ')));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), JSON.stringify(await page.evaluate(() => V104PROG.errs)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
