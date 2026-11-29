const L = require('../../tools/lib.cjs');
const prof = process.argv[2] || 'prog_pet';
(async () => {
  const { browser, page, log } = await L.open({ profile: prof, acct: { code: 'BC-PROG-' + prof.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4) + '01', co: 'テスト' + prof, who: '大森' } });
  await L.enter(page);
  await L.go(page, 'ops:reg', 3500);
  for (let round = 0; round < 12; round++) {
    const nxt = await page.evaluate(() => { const b = document.querySelector('#v100fReg [data-v100f="tbl"], #v100fReg [data-v100f="self"], #v100fReg [data-v100f="x"], #v100fReg [data-v100f="req"]'); if (b) return b.getAttribute('data-v100f'); const g = document.querySelector('#v100fReg [data-v100f="go"]:not(.ok)'); return g ? 'go' : ''; });
    if (!nxt) break;
    if (nxt === 'go') { await page.locator('#v100fReg [data-v100f="go"]:not(.ok)').first().click(); await page.waitForTimeout(1500); continue; }
    await page.locator(`#v100fReg [data-v100f="${nxt}"]`).first().click(); await page.waitForTimeout(700);
    if (nxt !== 'tbl') { await page.locator('[data-act="v90reg.evself"]').click(); await page.waitForTimeout(900); }
    else await page.waitForTimeout(600);
  }
  await page.waitForTimeout(1600);
  const r = await page.evaluate(() => ({ s3: V103STEP03().done + '/' + V103STEP03().total, jny: RDX.jnyNow().S.map(s => s.no + ':' + s.n + '/' + s.m), tab: Array.from(document.querySelectorAll('#well [data-onclick*="opsTab=\'reg\'"] i')).map(i => i.textContent + '|' + i.title).join(' / '), band: Array.from(document.querySelectorAll('.k-xsl .k-xslt span')).map(s => s.textContent).filter(Boolean)[0] || '', box: document.getElementById('v100fReg').innerText.slice(0, 300) }));
  console.log(JSON.stringify(r, null, 1));
  await L.go(page, 'db', 3500);
  console.log('chip:', await page.evaluate(() => Array.from(document.querySelectorAll('.v71ready')).map(e => e.innerText.replace(/\s+/g, ' ') + ' || title=' + ((e.querySelector('.v104p-reg') || {}).title || '')).join('\n')));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), JSON.stringify(await page.evaluate(() => V104PROG.errs)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
