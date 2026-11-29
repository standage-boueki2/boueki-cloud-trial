const { openAdm } = require('./fx.cjs');
(async () => {
  const X = await openAdm({});
  const { page } = X;
  const r = await page.evaluate(async () => {
    const cnt = { near: 0, spark: 0, cost: 0, mem: 0, pwl: 0 };
    let n0 = document.getElementById('v104admNear');
    const ob = new MutationObserver((ms) => { ms.forEach((m) => { [...m.addedNodes].forEach((x) => { if (!x.querySelector) return; if (x.id === 'v104admNear' || x.querySelector('#v104admNear')) cnt.near++; if (x.id === 'admspark' || (x.querySelector && x.querySelector('svg[data-v104spark]'))) cnt.spark++; if (x.id === 'costcard') cnt.cost++; if (x.id === 'admmem') cnt.mem++; if (x.id === 'v96admPwl') cnt.pwl++; }); }); });
    ob.observe(document.body, { childList: true, subtree: true });
    const p0 = { ...V104ADM.n, pwRe: V104ADM.pwRe, memRe: V104ADM.memRe, costRe: V104ADM.costRe, spRe: V104ADM.spRe, nearRe: V104ADM.nearRe };
    await new Promise((res) => setTimeout(res, 10000));
    ob.disconnect();
    return { cnt, p0, p1: { ...V104ADM.n, pwRe: V104ADM.pwRe, memRe: V104ADM.memRe, costRe: V104ADM.costRe, spRe: V104ADM.spRe, nearRe: V104ADM.nearRe }, errs: V104ADM.errs };
  });
  console.log(JSON.stringify(r));
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
