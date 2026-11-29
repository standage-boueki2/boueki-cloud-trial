// 管理コンソールの該当箇所の文字を取り出す（直す前・直した後の比較用）
const { openAdm } = require('./fx.cjs');
(async () => {
  const tag = process.argv[2] || 'x';
  const X = await openAdm({ admFail: process.argv.includes('fail'), trace: process.argv.includes('trace') });
  const { page, log } = X;
  const q = async () => page.evaluate(() => {
    const T = (s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim().slice(0, 600) : null; };
    const out = {};
    out.ver = [typeof BC20_VER !== 'undefined' && BC20_VER];
    out.banner = T('#v65a-admcard > p');
    out.pwlSum = T('#v96admPwl > summary');
    out.pwlRoles = [...document.querySelectorAll('#v96admPwl tbody tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ').slice(0, 80));
    out.memH = T('#admmem h3');
    out.memRows = [...document.querySelectorAll('#admmem tbody tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ').slice(0, 90));
    out.memCnt = T('#admmem .v61cnt');
    out.memEx = T('#v103admMemEx');
    out.accBasis = T('#v90accBasis');
    out.statusHs = [...document.querySelectorAll('section.k-card .k-hs')].map((e) => (e.hidden || e.classList.contains('v103adm-hid') ? '[hid]' : '') + e.innerText.slice(0, 120));
    out.dupBlock = [...document.querySelectorAll('.v100adm-dup p.h, [class*="v100adm-dup"] p.h')].map((e) => e.innerText.slice(0, 200));
    out.kpiDup = T('#v100admKpiDup');
    out.costRows = [...document.querySelectorAll('#costcard table tbody tr, #costcard .v82adm-row, #costcard [data-crow]')].map((tr) => tr.innerText.replace(/\s+/g, ' ').slice(0, 120)).slice(0, 8);
    const cc = document.getElementById('costcard'); out.costTxt = cc ? cc.innerText.replace(/\s+/g, ' ').slice(0, 1400) : null;
    out.spark = T('#admspark');
    out.sparkTitles = [...document.querySelectorAll('#admspark svg title')].map((t) => t.textContent).filter((t) => /11\/2[12]/.test(t));
    out.v104 = typeof V104ADM !== 'undefined' ? { err: V104ADM.err, errs: V104ADM.errs, n: V104ADM.n } : null;
    out.v103err = typeof V103ADM !== 'undefined' ? V103ADM.errs : null;
    out.kids = typeof V213 !== 'undefined' ? Object.keys(V213.kid || {}) : null;
    out.ledgerKid = (ADB.accounts || []).filter((a) => a._kid).length;
    return out;
  });
  const r = await q();
  for (const k of Object.keys(r)) console.log('##', k, typeof r[k] === 'string' ? r[k] : JSON.stringify(r[k]));
  console.log('## errors', JSON.stringify(log.errors.slice(0, 5)), 'csp', X.csp.length);
  await X.page.screenshot({ path: __dirname + '/probe_' + tag + '.png', fullPage: false });
  await X.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
