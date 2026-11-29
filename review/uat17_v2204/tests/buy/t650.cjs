const L = require('../../tools/lib.cjs');
(async () => {
  const { browser, page, log } = await L.open({ acct: { code: 'BUY-T2', co: 'テスト商事株式会社', who: '大森' } });
  const csp = []; page.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) csp.push(m.text().slice(0, 200)); });
  await L.enter(page);
  await L.loadSample(page, 'parts');
  await L.go(page, 'db', 3000);
  const r = await page.evaluate(() => {
    const S = v71obSt();
    const now = Date.now();
    const mk = (name, fit, kb, st, opt) => Object.assign({ id: 'OB-T' + name.replace(/\W/g, '').slice(0, 6), name, city: 'Hong Kong', url: st === 'nourl' ? '' : 'https://' + name.toLowerCase().replace(/\W+/g, '') + '.com.hk/', biz: '輸入商社・卸', fit, kb, why: 'ベアリングなど産業用部品を扱う', basis: '公開情報', contact: 'info@x.hk', size: '', note: '', ready: 15, st: 'new', v79s: 1 }, st === 'ok' ? { v79u: { st: 'ok' }, v79m: { addr: 'info@x.hk', src: 'site' } } : st === 'mid' ? { v79u: { st: 'ok' }, contact: '' , v79f: { st: 'ng' } } : st === 'fail' ? { v79u: { st: 'err', why: 'timeout' } } : {}, opt || {});
    const leads = [
      mk('Alpha Bearing', 30, 20, 'ok'), mk('Beta Industrial', 28, 15, 'ok'), mk('Gamma Parts', 25, 14, 'ok'),
      mk('Delta Trading', 20, 10, 'mid'), mk('Epsilon Supply', 22, 8, 'ok'), mk('Zeta Engineering', 18, 7, 'ok'),
      mk('Eta Machinery', 15, 10, 'ok'), mk('Theta Co', 12, 13, 'nourl'), mk('Iota Hardware', 25, 7, 'fail'), mk('Kappa Retail', 10, 5, 'nourl', { biz: 'EC・オンライン小売', why: '香港最大の総合 EC' })];
    leads.forEach(l => { l.pts = v79obScore(l); l.rank = v71obRank(l.pts); });
    S.runs.push({ at: now - 60000, cty: '香港', biz: [], bizNm: '全部', n: 10, how: 'ai', err: '', insight: 'テスト', types: [], kb: [], v1: 0, ready: { pts: 15, miss: [] }, leads, v79chk: { st: 'ok', at: now - 30000 }, v101: { asked: 10, aiN: 10 } });
    S.cur = S.runs.length - 1;
    v71obSave(); v71obPaint();
    return S.runs.length;
  });
  await page.waitForTimeout(1500);
  const out = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('#v71ob table.v71tb tbody tr[data-v71row]')].map(tr => (tr.querySelector('.v71pt') || {}).textContent + ' ' + (tr.querySelector('td:nth-child(3) b') || {}).textContent + ' | ' + (tr.querySelector('input[data-v71sel]') || {}).getAttribute?.('aria-label'));
    const chk = [...document.querySelectorAll('[data-v100chk],[data-v104b-chk],.v79chk')].map(x => x.innerText);
    const notes = [...document.querySelectorAll('.v101b-cnt,.v101b-cnt2,.v104b-sort,.v104b-few,[data-v103s-hold]')].map(x => x.className + ': ' + x.innerText);
    const inds = [...document.querySelectorAll("[data-v104b-ind]")].map(x => { const c = getComputedStyle(x); let p = x.parentElement, ch = []; while (p && ch.length < 6) { const cs = getComputedStyle(p); ch.push(p.tagName + "." + p.className + ":" + cs.display + "/" + cs.visibility + "/" + cs.height); p = p.parentElement; } return x.textContent + " || " + c.display + " " + c.visibility + " || " + ch.join(" < "); });
    return { rows, chk, notes, inds, err: V104BUY.errs, n: V104BUY.n };
  });
  console.log(JSON.stringify(out, null, 1));
  await L.shot(page, __dirname + '/t650.png');
  console.log('csp', csp.length, 'errors', JSON.stringify(log.errors.slice(0, 5)));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
