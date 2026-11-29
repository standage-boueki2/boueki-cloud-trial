const { openAdm } = require('./fx.cjs');
const fs = require('fs');
(async () => {
  const X = await openAdm({ tcDelay: 2600, staffDelay: 2200 });
  const { page, log } = X;
  // (a) 647
  await page.evaluate(() => { const b = document.getElementById('v75admGo'); if (b) b.scrollIntoView({ block: 'center' }); });
  const samples = [];
  await page.evaluate(() => { window.__smp = []; window.__iv = setInterval(() => { const b = document.getElementById('v75admGo'); const p = document.querySelector('#v75admOut p.nn'); window.__smp.push([b ? b.textContent : '', p ? p.textContent : '']); }, 100); });
  await page.click('#v75admGo');
  await page.waitForTimeout(7000);
  const sm = await page.evaluate(() => { clearInterval(window.__iv); return window.__smp; });
  const bad = sm.filter(([b, p]) => { const x = /（(\d+)秒）/.exec(b), y = /・(\d+)秒）$/.exec(p); return x && y && x[1] !== y[1]; });
  const busy = sm.filter(([b]) => /取得中/.test(b)).map(([b, p]) => b + ' / ' + p.slice(-8));
  console.log('647 busy samples (uniq):', [...new Set(busy)].join(' ; '));
  console.log('647 mismatches:', bad.length, 'final:', (await page.evaluate(() => (document.getElementById('v75admOut') || {}).innerText || '')).split('\n').find((l) => /一覧を取得しました/.test(l)));
  // (d) 643/669 stale heading
  await page.evaluate(() => { const b = document.getElementById('v90accBasis'); if (b) b.textContent = '（台帳の行 28件・アクセスコード 8種類・同じコードの重複 18行・端末の控えの名前 20行）'; });
  await page.waitForTimeout(1200);
  console.log('643 heading after stale write:', await page.evaluate(() => (document.getElementById('v90accBasis') || {}).textContent));
  // (e) 645 stale cost
  await page.evaluate(() => { const lid = V104ADM.lid; window.__keep = { lid: Object.assign({}, lid), kid: Object.assign({}, V104ADM.kid), v213: Object.assign({}, V213.kid), kids: ADB.accounts.map((a) => a._kid) }; Object.keys(lid).forEach((k) => delete lid[k]); Object.keys(V104ADM.kid).forEach((k) => delete V104ADM.kid[k]); V213.kid = {}; ADB.accounts.forEach((a) => { delete a._kid; }); costRepaint(); });
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => ((document.getElementById('costcard') || {}).innerText || '').split('\n').filter((l) => /TRIAL-2026|kb18/.test(l)).join(' | '));
  await page.evaluate(() => { ADB.accounts.forEach((a, i) => { if (window.__keep.kids[i]) a._kid = window.__keep.kids[i]; }); V104ADM.kick(); });
  await page.waitForTimeout(2500);
  const after = await page.evaluate(() => ((document.getElementById('costcard') || {}).innerText || '').split('\n').filter((l) => /TRIAL-2026|kb18/.test(l)).join(' | '));
  console.log('645 stale before:', before.replace(/\s+/g, ' '));
  console.log('645 after kick:', after.replace(/\s+/g, ' '), 'costRe', await page.evaluate(() => V104ADM.costRe));
  // (b) 667 detail
  await page.evaluate(() => admDetail('TRIAL-2026'));
  await page.waitForTimeout(3200);
  const det = await page.evaluate(() => {
    const pn = document.getElementById('pn') || document.body;
    const dt = [...pn.querySelectorAll('dt')].find((t) => /初回利用/.test(t.textContent));
    const tl = [...pn.querySelectorAll('#v70admTl .v70adm-tl > div')].map((d) => d.textContent.replace(/\s+/g, ' ')).filter((t) => /発行|初め|利用の記録/.test(t));
    return { dd: dt && dt.nextElementSibling ? dt.nextElementSibling.textContent : null, tl, note: (document.getElementById('v104admTlNote') || {}).textContent };
  });
  console.log('667 dd:', det.dd); console.log('667 tl:', JSON.stringify(det.tl)); console.log('667 note:', det.note);
  await page.screenshot({ path: __dirname + '/s_det.png' });
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  // (c) CSV
  const dl = async (fn) => { const [d] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.evaluate((f) => { window[f](); }, fn)]); const p = __dirname + '/' + d.suggestedFilename(); await d.saveAs(p); return p; };
  for (const fn of ['v33AdmCsvUse', 'v33AdmCsvLog']) {
    try {
      const p = await dl(fn); const b = fs.readFileSync(p); const bom = b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf; const t = b.toString('utf8').replace(/^﻿/, '');
      const lines = t.trim().split(/\r?\n/); const cells = lines.map((l) => l.split(','));
      const blanks = cells.slice(1).reduce((s, r) => s + r.filter((c) => c === '' || c === '""').length, 0);
      console.log('CSV', fn, require('path').basename(p), 'BOM', bom, 'rows', lines.length - 1, 'cols', cells[0].length, 'header', lines[0], 'blank cells', blanks);
      console.log('  sample:', lines.filter((l) => /kb18|TRIAL-2026|BC-FFFF/.test(l)).slice(0, 3).join('\n  '));
    } catch (e) { console.log('CSV fail', fn, e.message); }
  }
  console.log('log cap:', await page.evaluate(() => (document.querySelector('.v104adm-logcsv') || {}).textContent || '(none: screen not rendered)'));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'v104 errs', JSON.stringify(await page.evaluate(() => V104ADM.errs)));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
