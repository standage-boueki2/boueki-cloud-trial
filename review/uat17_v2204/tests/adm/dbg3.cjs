const { openAdm } = require('./fx.cjs');
(async () => {
  const X = await openAdm({ admFail: process.argv.includes('fail') });
  const r = await X.page.evaluate(() => ({ until: typeof V65A !== 'undefined' && V65A.adm && V65A.adm.pw ? V65A.adm.pw.until : 'none', pwKeys: typeof V65A !== 'undefined' && V65A.adm ? Object.keys(V65A.adm) : null, lid: V104ADM.lid, banner: (document.querySelector('#v65a-admcard > p') || {}).textContent, cost: (() => { const t = (document.getElementById('costcard') || {}).innerText || ''; const i = t.indexOf('ユーザー別'); return t.slice(i, i + 260).replace(/\n+/g, ' | '); })(), errs: V104ADM.errs }));
  console.log(JSON.stringify(r, null, 1));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
