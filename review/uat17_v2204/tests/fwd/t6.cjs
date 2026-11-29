const { openFwd, L } = require('./fx.cjs');
(async () => {
  const { browser, page, log, csp } = await openFwd();
  await L.go(page, 'finbox', 3000);
  for (const id of ['RQ-MYPK01', 'RQ-BL1027']) {
    await page.click(`button.v99frid[data-v99rid="${id}"]`); await page.waitForTimeout(2200);
    const t = await page.evaluate(() => document.getElementById('dw').innerText);
    const pick = (re) => (t.match(re) || []).slice(0, 6).join(' | ');
    console.log('==', id, '\n', t.slice(0, 900));
    console.log('  >>', pick(/[^\n]*(要確認|突出|期限切れ・順位の外|スポット)[^\n]*/g));
    if (id === 'RQ-MYPK01') await L.shot(page, __dirname + '/s6_det.png');
    await page.keyboard.press('Escape'); await page.waitForTimeout(700);
  }
  // B/L の入力で自動で反映（別の案件：RQ-TW0001 の案件に B/L 1.2m3）
  const res = await page.evaluate(async () => {
    const r = FWDB.reqs.find((x) => x.id === 'RQ-TW0001'); const id = v33CsId(v33CaseKey(r));
    v33Put('cs', id, { cbm: '0.9m3', bl: 'TEST-BL-1' });
    await new Promise((ok) => setTimeout(ok, 600));
    const c = v33Cases().find((k) => v33CsId(k.key) === id);
    return { last: V104FWD.lastAuto && { n: V104FWD.lastAuto.n, old: V104FWD.lastAuto.old, neu: V104FWD.lastAuto.neu }, applied: (v97fVolApplied(c, v33One('cs', id)) || []).map((x) => x.cty + ' ' + x.old + '→' + x.neu) };
  });
  console.log('BLAUTO', JSON.stringify(res));
  await L.go(page, 'finbox', 2500);
  const row = await page.evaluate(() => { const tr = document.querySelector('#well tr[data-v99rid="RQ-TW0001"]'); return tr ? tr.innerText.replace(/\s+/g, ' ') : 'none'; });
  console.log('ROW TW0001', row);
  console.log('V errs', JSON.stringify(await page.evaluate(() => V104FWD.errs)));
  console.log('errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', csp.length);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
