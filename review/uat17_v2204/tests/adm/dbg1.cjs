const { openAdm } = require('./fx.cjs');
(async () => {
  const X = await openAdm({});
  const r = await X.page.evaluate(() => {
    const C = V103admCount();
    const A = costAgg(0, Date.now());
    return { of: C.of['kb18bf1ee2c33a77d'], wrapped: !!costAgg.__v103adm, rowsWrapped: !!costUserRows.__v103adm, sw: V103ADM_SW.cost, byUser: Object.keys(A.byUser), rows: costUserRows(A).map(r => [r.code, r.calls, r.aiQ]), err: V103ADM.errs };
  });
  console.log(JSON.stringify(r));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
