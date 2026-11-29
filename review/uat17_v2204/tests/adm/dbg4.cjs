const { openAdm } = require('./fx.cjs');
(async () => {
  const fail = process.argv.includes('fail');
  const X = await openAdm({ admFail: fail });
  const r = await X.page.evaluate(() => {
    const t = (document.getElementById('costcard') || {}).innerText || '';
    const rows = t.split('\n').filter((l) => /TRIAL-2026|FWD-2026|kb18|k5041/.test(l));
    return { until: typeof V65A !== 'undefined' && V65A.adm && V65A.adm.pw ? V65A.adm.pw.until : 'none', costRows: rows.slice(0, 6), banner: ((document.querySelector('#v65a-admcard > p') || {}).textContent || '').slice(0, 140), accBasis: (document.getElementById('v90accBasis') || {}).textContent, costRe: V104ADM.costRe, n: V104ADM.n };
  });
  console.log(JSON.stringify(r, null, 1));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
